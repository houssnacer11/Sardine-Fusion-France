import { Router, type IRouter } from "express";
import { db, categoriesTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { serializeCategory } from "../lib/serializers";

const router: IRouter = Router();

router.get("/categories", async (_req, res) => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .orderBy(categoriesTable.sortOrder);

  const counts = await db
    .select({
      categoryId: productsTable.categoryId,
      count: sql<number>`count(*)::int`,
    })
    .from(productsTable)
    .groupBy(productsTable.categoryId);

  const countMap = new Map(counts.map((c) => [c.categoryId, c.count]));

  res.json(
    categories.map((c) => serializeCategory(c, countMap.get(c.id) ?? 0)),
  );
});

router.get("/categories/:slug", async (req, res) => {
  const slug = String(req.params.slug);
  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.slug, slug))
    .limit(1);
  if (!category) {
    res.status(404).json({ error: "Catégorie introuvable" });
    return;
  }
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(eq(productsTable.categoryId, category.id));
  res.json(serializeCategory(category, count ?? 0));
});

export default router;
