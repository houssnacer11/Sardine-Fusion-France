import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  serializeCategory,
  serializeProduct,
} from "../lib/serializers";

const router: IRouter = Router();

router.get("/home/landing", async (_req, res) => {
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

  const products = await db.select().from(productsTable);
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  const lookup = (p: (typeof products)[number]) => {
    const c = categoryById.get(p.categoryId);
    return c
      ? { slug: c.slug, nameFr: c.nameFr, nameAr: c.nameAr }
      : { slug: "", nameFr: "", nameAr: "" };
  };

  const featured = products
    .filter((p) => p.isFeatured)
    .slice(0, 8)
    .map((p) => serializeProduct(p, lookup(p)));
  const newArrivals = [...products]
    .filter((p) => p.isNew)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 8)
    .map((p) => serializeProduct(p, lookup(p)));
  const onSale = products
    .filter((p) => p.isOnSale)
    .slice(0, 8)
    .map((p) => serializeProduct(p, lookup(p)));

  const heroBanners = [
    {
      id: "hero-1",
      titleFr: "La mer tunisienne, livrée chez vous",
      titleAr: "البحر التونسي إلى باب دارك",
      subtitleFr: "Pêché le matin, livré le jour même dans tout le pays.",
      subtitleAr: "صيد طازج كل صباح، توصيل في نفس اليوم.",
      imageUrl:
        "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=80",
      ctaLabelFr: "Découvrir le catalogue",
      ctaLabelAr: "اكتشف المنتجات",
      ctaHref: "/catalogue",
    },
    {
      id: "hero-2",
      titleFr: "Sardines & anchois de Mahdia",
      titleAr: "سردينة وأنشوة المهدية",
      subtitleFr: "Le meilleur des poissons bleus, fraîchement préparé.",
      subtitleAr: "أفضل الأسماك الزرقاء، طازجة ومحضرة بعناية.",
      imageUrl:
        "https://images.unsplash.com/photo-1535392432937-a27c36ec07b5?w=1600&q=80",
      ctaLabelFr: "Voir les sardines",
      ctaLabelAr: "شاهد السردينة",
      ctaHref: "/categorie/poissons-frais",
    },
    {
      id: "hero-3",
      titleFr: "Livraison gratuite dès 150 DT",
      titleAr: "توصيل مجاني ابتداءً من 150 د.ت",
      subtitleFr: "Partout en Tunisie, paiement à la livraison ou en ligne.",
      subtitleAr: "في كامل تراب الجمهورية، دفع عند الاستلام أو عبر الإنترنت.",
      imageUrl:
        "https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?w=1600&q=80",
      ctaLabelFr: "Commander maintenant",
      ctaLabelAr: "اطلب الآن",
      ctaHref: "/catalogue",
    },
  ];

  const topCategories = categories
    .slice(0, 6)
    .map((c) => serializeCategory(c, countMap.get(c.id) ?? 0));

  res.json({
    heroBanners,
    featuredProducts: featured,
    newArrivals,
    onSale,
    topCategories,
    productCount: products.length,
    categoryCount: categories.length,
  });
});

export default router;
