import { db, productsTable } from "@workspace/db";
import { inArray } from "drizzle-orm";
import {
  shippingFeeForGovernorate,
  VAT_RATE,
  FREE_SHIPPING_THRESHOLD_TND,
} from "./governorates";

export interface QuoteItemInput {
  productId: string;
  quantity: number;
}

export interface QuoteLine {
  productId: string;
  slug: string;
  nameFr: string;
  nameAr: string;
  imageUrl: string;
  unit: string;
  quantity: number;
  unitPriceTnd: number;
  lineTotalTnd: number;
  inStock: boolean;
  availableStock: number;
  numericProductId: number;
}

export interface QuoteResult {
  lines: QuoteLine[];
  subtotalTnd: number;
  shippingTnd: number;
  discountTnd: number;
  vatTnd: number;
  totalTnd: number;
  freeShippingThresholdTnd: number;
  appliedCouponCode: string | null;
  warnings: string[];
}

const COUPONS: Record<string, { discountPct: number }> = {
  BIENVENUE10: { discountPct: 0.1 },
  POISSON5: { discountPct: 0.05 },
};

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export async function quoteCart(
  items: QuoteItemInput[],
  governorate: string | null | undefined,
  couponCode: string | null | undefined,
): Promise<QuoteResult> {
  const warnings: string[] = [];
  const ids = items
    .map((it) => Number(it.productId))
    .filter((n) => Number.isInteger(n) && n > 0);

  if (ids.length === 0) {
    return {
      lines: [],
      subtotalTnd: 0,
      shippingTnd: 0,
      discountTnd: 0,
      vatTnd: 0,
      totalTnd: 0,
      freeShippingThresholdTnd: FREE_SHIPPING_THRESHOLD_TND,
      appliedCouponCode: null,
      warnings: ["Le panier est vide"],
    };
  }

  const products = await db
    .select()
    .from(productsTable)
    .where(inArray(productsTable.id, ids));

  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines: QuoteLine[] = [];

  for (const it of items) {
    const numericId = Number(it.productId);
    const product = productMap.get(numericId);
    if (!product) {
      warnings.push(`Produit introuvable (id ${it.productId})`);
      continue;
    }
    const quantity = Math.max(1, Math.floor(it.quantity));
    const availableStock = product.stockQuantity;
    const inStock = availableStock > 0;
    const cappedQty = Math.min(quantity, Math.max(availableStock, 0));
    if (cappedQty < quantity) {
      warnings.push(
        `Stock limité pour ${product.nameFr}: ${availableStock} disponibles`,
      );
    }
    const unitPrice = Number(product.priceTnd);
    const lineTotal = round3(unitPrice * cappedQty);
    lines.push({
      productId: String(product.id),
      slug: product.slug,
      nameFr: product.nameFr,
      nameAr: product.nameAr,
      imageUrl: product.imageUrl,
      unit: product.unit,
      quantity: cappedQty,
      unitPriceTnd: unitPrice,
      lineTotalTnd: lineTotal,
      inStock,
      availableStock,
      numericProductId: product.id,
    });
  }

  const subtotal = round3(lines.reduce((s, l) => s + l.lineTotalTnd, 0));

  let discount = 0;
  let appliedCoupon: string | null = null;
  if (couponCode) {
    const code = couponCode.trim().toUpperCase();
    const coupon = COUPONS[code];
    if (coupon) {
      discount = round3(subtotal * coupon.discountPct);
      appliedCoupon = code;
    } else {
      warnings.push("Code promo invalide");
    }
  }

  const subtotalAfterDiscount = round3(Math.max(0, subtotal - discount));
  const shipping = lines.length === 0
    ? 0
    : shippingFeeForGovernorate(governorate, subtotalAfterDiscount);
  const vat = round3(subtotalAfterDiscount * VAT_RATE);
  const total = round3(subtotalAfterDiscount + shipping + vat);

  return {
    lines,
    subtotalTnd: subtotal,
    shippingTnd: shipping,
    discountTnd: discount,
    vatTnd: vat,
    totalTnd: total,
    freeShippingThresholdTnd: FREE_SHIPPING_THRESHOLD_TND,
    appliedCouponCode: appliedCoupon,
    warnings,
  };
}
