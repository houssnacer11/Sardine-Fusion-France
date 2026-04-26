import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  numeric,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";
import { categoriesTable } from "./categories";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar").notNull(),
  shortDescriptionFr: text("short_description_fr").notNull().default(""),
  shortDescriptionAr: text("short_description_ar").notNull().default(""),
  descriptionFr: text("description_fr").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  ingredientsFr: text("ingredients_fr"),
  ingredientsAr: text("ingredients_ar"),
  storageInstructionsFr: text("storage_instructions_fr"),
  storageInstructionsAr: text("storage_instructions_ar"),
  preparationTipsFr: text("preparation_tips_fr"),
  preparationTipsAr: text("preparation_tips_ar"),
  priceTnd: numeric("price_tnd", { precision: 10, scale: 3 }).notNull(),
  compareAtPriceTnd: numeric("compare_at_price_tnd", {
    precision: 10,
    scale: 3,
  }),
  unit: text("unit").notNull().default("kg"),
  weightG: integer("weight_g"),
  imageUrl: text("image_url").notNull(),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categoriesTable.id),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  isOnSale: boolean("is_on_sale").notNull().default(false),
  rating: numeric("rating", { precision: 3, scale: 2 }).notNull().default("0"),
  reviewCount: integer("review_count").notNull().default(0),
  origin: text("origin").notNull().default(""),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  nutritionalInfo: jsonb("nutritional_info").$type<{
    energyKcal?: number;
    proteinG?: number;
    fatG?: number;
    carbsG?: number;
    saltG?: number;
  } | null>(),
  salesCount: integer("sales_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Product = typeof productsTable.$inferSelect;
export type InsertProduct = typeof productsTable.$inferInsert;
