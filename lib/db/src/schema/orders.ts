import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  userId: text("user_id").notNull(),
  status: text("status").notNull().default("pending_payment"),
  paymentMethod: text("payment_method").notNull(),
  paymentStatus: text("payment_status").notNull().default("pending"),
  subtotalTnd: numeric("subtotal_tnd", { precision: 10, scale: 3 }).notNull(),
  shippingTnd: numeric("shipping_tnd", { precision: 10, scale: 3 }).notNull(),
  discountTnd: numeric("discount_tnd", { precision: 10, scale: 3 })
    .notNull()
    .default("0"),
  vatTnd: numeric("vat_tnd", { precision: 10, scale: 3 })
    .notNull()
    .default("0"),
  totalTnd: numeric("total_tnd", { precision: 10, scale: 3 }).notNull(),
  shippingAddress: jsonb("shipping_address")
    .$type<{
      fullName: string;
      phone: string;
      line1: string;
      line2?: string | null;
      city: string;
      governorate: string;
      postalCode: string;
    }>()
    .notNull(),
  notes: text("notes"),
  transactionId: text("transaction_id"),
  deliveryEstimate: text("delivery_estimate"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const orderItemsTable = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => ordersTable.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull(),
  slug: text("slug").notNull(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar").notNull(),
  imageUrl: text("image_url").notNull(),
  unit: text("unit").notNull(),
  quantity: integer("quantity").notNull(),
  unitPriceTnd: numeric("unit_price_tnd", {
    precision: 10,
    scale: 3,
  }).notNull(),
  lineTotalTnd: numeric("line_total_tnd", {
    precision: 10,
    scale: 3,
  }).notNull(),
});

export type Order = typeof ordersTable.$inferSelect;
export type InsertOrder = typeof ordersTable.$inferInsert;
export type OrderItem = typeof orderItemsTable.$inferSelect;
export type InsertOrderItem = typeof orderItemsTable.$inferInsert;
