import type { Product, Category, Order, OrderItem } from "@workspace/db";

export function serializeCategory(
  c: Category,
  productCount: number,
) {
  return {
    id: String(c.id),
    slug: c.slug,
    nameFr: c.nameFr,
    nameAr: c.nameAr,
    descriptionFr: c.descriptionFr,
    descriptionAr: c.descriptionAr,
    imageUrl: c.imageUrl,
    productCount,
  };
}

export function serializeProduct(
  p: Product,
  category: Pick<Category, "slug" | "nameFr" | "nameAr">,
) {
  return {
    id: String(p.id),
    slug: p.slug,
    nameFr: p.nameFr,
    nameAr: p.nameAr,
    shortDescriptionFr: p.shortDescriptionFr,
    shortDescriptionAr: p.shortDescriptionAr,
    priceTnd: Number(p.priceTnd),
    compareAtPriceTnd: p.compareAtPriceTnd
      ? Number(p.compareAtPriceTnd)
      : null,
    unit: p.unit,
    weightG: p.weightG ?? null,
    imageUrl: p.imageUrl,
    gallery: p.gallery ?? [],
    categorySlug: category.slug,
    categoryNameFr: category.nameFr,
    categoryNameAr: category.nameAr,
    inStock: p.stockQuantity > 0,
    stockQuantity: p.stockQuantity,
    isFeatured: p.isFeatured,
    isNew: p.isNew,
    isOnSale: p.isOnSale,
    rating: Number(p.rating),
    reviewCount: p.reviewCount,
    origin: p.origin,
    tags: p.tags ?? [],
  };
}

export function serializeProductDetail(
  p: Product,
  category: Pick<Category, "slug" | "nameFr" | "nameAr">,
  related: Array<{
    product: Product;
    category: Pick<Category, "slug" | "nameFr" | "nameAr">;
  }>,
) {
  return {
    ...serializeProduct(p, category),
    descriptionFr: p.descriptionFr,
    descriptionAr: p.descriptionAr,
    ingredientsFr: p.ingredientsFr ?? null,
    ingredientsAr: p.ingredientsAr ?? null,
    nutritionalInfo: p.nutritionalInfo ?? null,
    storageInstructionsFr: p.storageInstructionsFr ?? null,
    storageInstructionsAr: p.storageInstructionsAr ?? null,
    preparationTipsFr: p.preparationTipsFr ?? null,
    preparationTipsAr: p.preparationTipsAr ?? null,
    relatedProducts: related.map((r) => serializeProduct(r.product, r.category)),
  };
}

export function serializeOrder(o: Order, items: OrderItem[]) {
  return {
    id: String(o.id),
    reference: o.reference,
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    items: items.map((it) => ({
      id: String(it.id),
      productId: String(it.productId),
      slug: it.slug,
      nameFr: it.nameFr,
      nameAr: it.nameAr,
      imageUrl: it.imageUrl,
      unit: it.unit,
      quantity: it.quantity,
      unitPriceTnd: Number(it.unitPriceTnd),
      lineTotalTnd: Number(it.lineTotalTnd),
    })),
    subtotalTnd: Number(o.subtotalTnd),
    shippingTnd: Number(o.shippingTnd),
    discountTnd: Number(o.discountTnd),
    vatTnd: Number(o.vatTnd),
    totalTnd: Number(o.totalTnd),
    shippingAddress: o.shippingAddress,
    notes: o.notes ?? null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    deliveryEstimate: o.deliveryEstimate ?? null,
  };
}
