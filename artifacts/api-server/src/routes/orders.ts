import { Router, type IRouter } from "express";
import {
  db,
  ordersTable,
  orderItemsTable,
  productsTable,
  addressesTable,
} from "@workspace/db";
import { and, desc, eq, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import {
  CreateOrderBody,
  PayOrderBody,
} from "@workspace/api-zod";
import { quoteCart } from "../lib/cart";
import { serializeOrder } from "../lib/serializers";

const router: IRouter = Router();

function generateOrderReference(): string {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `PT-${yyyy}${mm}${dd}-${rand}`;
}

function fmtDeliveryEstimate(daysFrom: number, daysTo: number): string {
  const start = new Date();
  start.setDate(start.getDate() + daysFrom);
  const end = new Date();
  end.setDate(end.getDate() + daysTo);
  const fmt = (d: Date) =>
    `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  return `${fmt(start)} - ${fmt(end)}`;
}

router.get("/orders", requireAuth, async (req, res) => {
  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, req.userId!))
    .orderBy(desc(ordersTable.createdAt));
  if (orders.length === 0) {
    res.json([]);
    return;
  }
  const allItems = await db.select().from(orderItemsTable);
  const itemsByOrder = new Map<number, typeof allItems>();
  for (const it of allItems) {
    if (!itemsByOrder.has(it.orderId)) itemsByOrder.set(it.orderId, []);
    itemsByOrder.get(it.orderId)!.push(it);
  }
  res.json(
    orders.map((o) => serializeOrder(o, itemsByOrder.get(o.id) ?? [])),
  );
});

router.get("/orders/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "ID invalide" });
    return;
  }
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!)))
    .limit(1);
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }
  const items = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, order.id));
  res.json(serializeOrder(order, items));
});

router.post("/orders", requireAuth, async (req, res) => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Commande invalide" });
    return;
  }
  const { items, addressId, shippingAddress, paymentMethod, couponCode, notes } =
    parsed.data;

  let address: {
    fullName: string;
    phone: string;
    line1: string;
    line2: string | null;
    city: string;
    governorate: string;
    postalCode: string;
  } | null = null;

  if (addressId) {
    const numId = Number(addressId);
    if (!Number.isInteger(numId)) {
      res.status(400).json({ error: "ID adresse invalide" });
      return;
    }
    const [a] = await db
      .select()
      .from(addressesTable)
      .where(
        and(eq(addressesTable.id, numId), eq(addressesTable.userId, req.userId!)),
      )
      .limit(1);
    if (!a) {
      res.status(400).json({ error: "Adresse introuvable" });
      return;
    }
    address = {
      fullName: a.fullName,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2 ?? null,
      city: a.city,
      governorate: a.governorate,
      postalCode: a.postalCode,
    };
  } else if (shippingAddress) {
    address = {
      fullName: shippingAddress.fullName,
      phone: shippingAddress.phone,
      line1: shippingAddress.line1,
      line2: shippingAddress.line2 ?? null,
      city: shippingAddress.city,
      governorate: shippingAddress.governorate,
      postalCode: shippingAddress.postalCode,
    };
  } else {
    res.status(400).json({ error: "Adresse de livraison requise" });
    return;
  }

  const phoneRegex = /^(\+216)?[0-9]{8}$/;
  if (!phoneRegex.test(address.phone.replace(/\s/g, ""))) {
    res.status(400).json({ error: "Numéro de téléphone invalide" });
    return;
  }

  const quote = await quoteCart(items, address.governorate, couponCode ?? null);
  if (quote.lines.length === 0) {
    res.status(400).json({ error: "Aucun article valide dans la commande" });
    return;
  }
  const stockIssue = quote.lines.find((l) => l.quantity === 0);
  if (stockIssue) {
    res.status(400).json({
      error: `Stock insuffisant pour ${stockIssue.nameFr}`,
    });
    return;
  }

  const reference = generateOrderReference();
  const deliveryEstimate = fmtDeliveryEstimate(1, 3);
  const initialStatus =
    paymentMethod === "card" ? "pending_payment" : "processing";
  const initialPaymentStatus = paymentMethod === "card" ? "pending" : "pending";

  const result = await db.transaction(async (tx) => {
    for (const line of quote.lines) {
      const updated = await tx
        .update(productsTable)
        .set({
          stockQuantity: sql`${productsTable.stockQuantity} - ${line.quantity}`,
          salesCount: sql`${productsTable.salesCount} + ${line.quantity}`,
        })
        .where(
          and(
            eq(productsTable.id, line.numericProductId),
            sql`${productsTable.stockQuantity} >= ${line.quantity}`,
          ),
        )
        .returning({ id: productsTable.id });
      if (updated.length === 0) {
        throw new Error(`Stock insuffisant pour ${line.nameFr}`);
      }
    }
    const [order] = await tx
      .insert(ordersTable)
      .values({
        reference,
        userId: req.userId!,
        status: initialStatus,
        paymentMethod,
        paymentStatus: initialPaymentStatus,
        subtotalTnd: String(quote.subtotalTnd),
        shippingTnd: String(quote.shippingTnd),
        discountTnd: String(quote.discountTnd),
        vatTnd: String(quote.vatTnd),
        totalTnd: String(quote.totalTnd),
        shippingAddress: address!,
        notes: notes ?? null,
        deliveryEstimate,
      })
      .returning();

    const inserted = await tx
      .insert(orderItemsTable)
      .values(
        quote.lines.map((l) => ({
          orderId: order.id,
          productId: l.numericProductId,
          slug: l.slug,
          nameFr: l.nameFr,
          nameAr: l.nameAr,
          imageUrl: l.imageUrl,
          unit: l.unit,
          quantity: l.quantity,
          unitPriceTnd: String(l.unitPriceTnd),
          lineTotalTnd: String(l.lineTotalTnd),
        })),
      )
      .returning();

    return { order, items: inserted };
  });

  res.status(201).json(serializeOrder(result.order, result.items));
});

router.post("/orders/:id/pay", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "ID invalide" });
    return;
  }
  const parsed = PayOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Données de paiement invalides" });
    return;
  }
  const { cardNumber, expiryMonth, expiryYear, cvv } = parsed.data;
  const cleanCard = cardNumber.replace(/\s/g, "");

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!)))
    .limit(1);
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }
  if (order.paymentStatus === "paid") {
    res.status(400).json({ error: "Commande déjà payée" });
    return;
  }
  if (order.paymentMethod !== "card") {
    res.status(400).json({
      error: "Cette commande n'utilise pas le paiement par carte",
    });
    return;
  }

  const validCard =
    /^[0-9]{13,19}$/.test(cleanCard) &&
    /^[0-9]{3,4}$/.test(cvv) &&
    /^[0-9]{1,2}$/.test(expiryMonth) &&
    /^[0-9]{2,4}$/.test(expiryYear);

  const expM = Number(expiryMonth);
  const expY = Number(expiryYear) < 100 ? 2000 + Number(expiryYear) : Number(expiryYear);
  const now = new Date();
  const expiryValid =
    expM >= 1 &&
    expM <= 12 &&
    (expY > now.getFullYear() ||
      (expY === now.getFullYear() && expM >= now.getMonth() + 1));

  // Test card 4000... declines, others succeed (sandbox simulation)
  const declined = cleanCard.startsWith("4000000000000002");

  if (!validCard || !expiryValid || declined) {
    await db
      .update(ordersTable)
      .set({ paymentStatus: "failed", updatedAt: new Date() })
      .where(eq(ordersTable.id, order.id));
    res.status(402).json({
      success: false,
      orderId: String(order.id),
      orderReference: order.reference,
      transactionId: null,
      messageFr: declined
        ? "Paiement refusé par votre banque. Veuillez utiliser une autre carte."
        : "Données de carte invalides.",
      messageAr: declined
        ? "تم رفض الدفع من قبل البنك. الرجاء استخدام بطاقة أخرى."
        : "بيانات البطاقة غير صحيحة.",
    });
    return;
  }

  const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const [updated] = await db
    .update(ordersTable)
    .set({
      paymentStatus: "paid",
      status: "processing",
      transactionId,
      updatedAt: new Date(),
    })
    .where(eq(ordersTable.id, order.id))
    .returning();

  res.json({
    success: true,
    orderId: String(updated.id),
    orderReference: updated.reference,
    transactionId,
    messageFr: "Paiement accepté. Votre commande est en cours de préparation.",
    messageAr: "تم قبول الدفع. طلبك قيد التجهيز.",
  });
});

export default router;
