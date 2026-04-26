import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { and, asc, desc, eq, gte, ilike, lte, ne, or, sql } from "drizzle-orm";
import {
  serializeProduct,
  serializeProductDetail,
} from "../lib/serializers";
import { ListProductsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products/featured", async (_req, res) => {
  const rows = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .innerJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isFeatured, true))
    .limit(12);
  res.json(rows.map((r) => serializeProduct(r.p, r.c)));
});

router.get("/products/bestsellers", async (_req, res) => {
  const rows = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .innerJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(desc(productsTable.salesCount))
    .limit(12);
  res.json(rows.map((r) => serializeProduct(r.p, r.c)));
});

router.get("/products/:slug", async (req, res) => {
  const slug = String(req.params.slug);
  const [row] = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .innerJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.slug, slug))
    .limit(1);
  if (!row) {
    res.status(404).json({ error: "Produit introuvable" });
    return;
  }
  const related = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .innerJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(
      and(
        eq(productsTable.categoryId, row.p.categoryId),
        ne(productsTable.id, row.p.id),
      ),
    )
    .limit(4);
  res.json(
    serializeProductDetail(
      row.p,
      row.c,
      related.map((r) => ({ product: r.p, category: r.c })),
    ),
  );
});

router.get("/products", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Paramètres invalides" });
    return;
  }
  const {
    category,
    search,
    sort,
    minPrice,
    maxPrice,
    inStock,
  } = parsed.data;

  const conditions = [];
  if (category) {
    const [cat] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, category))
      .limit(1);
    if (cat) {
      conditions.push(eq(productsTable.categoryId, cat.id));
    } else {
      res.json([]);
      return;
    }
  }
  if (search) {
    conditions.push(
      or(
        ilike(productsTable.nameFr, `%${search}%`),
        ilike(productsTable.nameAr, `%${search}%`),
        ilike(productsTable.shortDescriptionFr, `%${search}%`),
      )!,
    );
  }
  if (typeof minPrice === "number") {
    conditions.push(gte(productsTable.priceTnd, String(minPrice)));
  }
  if (typeof maxPrice === "number") {
    conditions.push(lte(productsTable.priceTnd, String(maxPrice)));
  }
  if (inStock === true) {
    conditions.push(gte(productsTable.stockQuantity, 1));
  }

  const orderBy = (() => {
    switch (sort) {
      case "price_asc":
        return asc(productsTable.priceTnd);
      case "price_desc":
        return desc(productsTable.priceTnd);
      case "popular":
        return desc(productsTable.salesCount);
      case "newest":
      default:
        return desc(productsTable.createdAt);
    }
  })();

  const rows = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .innerJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(orderBy)
    .limit(120);

  res.json(rows.map((r) => serializeProduct(r.p, r.c)));
});

export default router;
