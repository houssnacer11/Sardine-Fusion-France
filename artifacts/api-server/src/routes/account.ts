import { Router, type IRouter } from "express";
import { db, addressesTable, ordersTable, orderItemsTable } from "@workspace/db";
import { and, desc, eq, sum } from "drizzle-orm";
import { clerkClient, getAuth } from "@clerk/express";
import { requireAuth } from "../middlewares/requireAuth";
import {
  CreateMyAddressBody,
  UpdateMyAddressBody,
} from "@workspace/api-zod";
import { serializeOrder } from "../lib/serializers";

const router: IRouter = Router();

function serializeAddress(a: typeof addressesTable.$inferSelect) {
  return {
    id: String(a.id),
    label: a.label,
    fullName: a.fullName,
    phone: a.phone,
    line1: a.line1,
    line2: a.line2 ?? null,
    city: a.city,
    governorate: a.governorate,
    postalCode: a.postalCode,
    isDefault: a.isDefault,
  };
}

router.get("/me", requireAuth, async (req, res) => {
  const userId = req.userId!;
  try {
    const user = await clerkClient.users.getUser(userId);
    res.json({
      id: userId,
      email:
        user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
          ?.emailAddress ??
        user.emailAddresses[0]?.emailAddress ??
        "",
      firstName: user.firstName ?? null,
      lastName: user.lastName ?? null,
      phone:
        user.phoneNumbers.find((p) => p.id === user.primaryPhoneNumberId)
          ?.phoneNumber ?? null,
      createdAt: new Date(user.createdAt).toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to load Clerk user");
    res.json({
      id: userId,
      email: "",
      firstName: null,
      lastName: null,
      phone: null,
      createdAt: new Date().toISOString(),
    });
  }
});

router.get("/me/addresses", requireAuth, async (req, res) => {
  const rows = await db
    .select()
    .from(addressesTable)
    .where(eq(addressesTable.userId, req.userId!))
    .orderBy(desc(addressesTable.isDefault), desc(addressesTable.createdAt));
  res.json(rows.map(serializeAddress));
});

router.post("/me/addresses", requireAuth, async (req, res) => {
  const parsed = CreateMyAddressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Adresse invalide" });
    return;
  }
  const data = parsed.data;
  if (data.isDefault) {
    await db
      .update(addressesTable)
      .set({ isDefault: false })
      .where(eq(addressesTable.userId, req.userId!));
  }
  const existing = await db
    .select({ id: addressesTable.id })
    .from(addressesTable)
    .where(eq(addressesTable.userId, req.userId!))
    .limit(1);
  const isDefault = data.isDefault ?? existing.length === 0;
  const [created] = await db
    .insert(addressesTable)
    .values({
      userId: req.userId!,
      label: data.label,
      fullName: data.fullName,
      phone: data.phone,
      line1: data.line1,
      line2: data.line2 ?? null,
      city: data.city,
      governorate: data.governorate,
      postalCode: data.postalCode,
      isDefault,
    })
    .returning();
  res.status(201).json(serializeAddress(created));
});

router.patch("/me/addresses/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "ID invalide" });
    return;
  }
  const parsed = UpdateMyAddressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Adresse invalide" });
    return;
  }
  const data = parsed.data;
  const [existing] = await db
    .select()
    .from(addressesTable)
    .where(
      and(eq(addressesTable.id, id), eq(addressesTable.userId, req.userId!)),
    )
    .limit(1);
  if (!existing) {
    res.status(404).json({ error: "Adresse introuvable" });
    return;
  }
  if (data.isDefault) {
    await db
      .update(addressesTable)
      .set({ isDefault: false })
      .where(eq(addressesTable.userId, req.userId!));
  }
  const [updated] = await db
    .update(addressesTable)
    .set({
      label: data.label,
      fullName: data.fullName,
      phone: data.phone,
      line1: data.line1,
      line2: data.line2 ?? null,
      city: data.city,
      governorate: data.governorate,
      postalCode: data.postalCode,
      isDefault: data.isDefault ?? existing.isDefault,
    })
    .where(eq(addressesTable.id, id))
    .returning();
  res.json(serializeAddress(updated));
});

router.delete("/me/addresses/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "ID invalide" });
    return;
  }
  const result = await db
    .delete(addressesTable)
    .where(
      and(eq(addressesTable.id, id), eq(addressesTable.userId, req.userId!)),
    )
    .returning({ id: addressesTable.id });
  if (result.length === 0) {
    res.status(404).json({ error: "Adresse introuvable" });
    return;
  }
  res.status(204).end();
});

router.get("/me/dashboard", requireAuth, async (req, res) => {
  const userId = req.userId!;
  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, userId))
    .orderBy(desc(ordersTable.createdAt))
    .limit(5);
  const items = orders.length
    ? await db
        .select()
        .from(orderItemsTable)
        .where(
          eq(
            orderItemsTable.orderId,
            orders[0].id,
          ),
        )
    : [];
  const itemsByOrder = new Map<number, typeof items>();
  if (orders.length) {
    const allItems = await db
      .select()
      .from(orderItemsTable);
    for (const it of allItems) {
      if (!itemsByOrder.has(it.orderId))
        itemsByOrder.set(it.orderId, []);
      itemsByOrder.get(it.orderId)!.push(it);
    }
  }
  const allUserOrders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, userId));
  const totalSpent = allUserOrders.reduce(
    (s, o) => s + Number(o.totalTnd),
    0,
  );
  const addressCount = await db
    .select({ id: addressesTable.id })
    .from(addressesTable)
    .where(eq(addressesTable.userId, userId));
  const loyaltyPoints = Math.floor(totalSpent);
  res.json({
    recentOrders: orders.map((o) =>
      serializeOrder(o, itemsByOrder.get(o.id) ?? []),
    ),
    totalOrders: allUserOrders.length,
    totalSpentTnd: Math.round(totalSpent * 1000) / 1000,
    loyaltyPoints,
    savedAddressCount: addressCount.length,
  });
});

export default router;
