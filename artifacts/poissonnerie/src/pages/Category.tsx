import { useParams, Link } from "wouter";
import { useGetCategoryBySlug, useListProducts } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { ProductCard } from "@/components/ui/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight } from "lucide-react";

export default function Category() {
  const params = useParams<{ slug: string }>();
  const { t, language, isRtl } = useTranslation();
  
  const { data: category, isLoading: isLoadingCategory } = useGetCategoryBySlug(params.slug || "");
  const { data: products, isLoading: isLoadingProducts } = useListProducts({ category: params.slug });

  if (isLoadingCategory) {
    return (
      <div className="animate-pulse pb-12">
        <Skeleton className="w-full h-64 rounded-none mb-8" />
        <div className="container mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Catégorie non trouvée</h1>
        <Link href="/catalogue" className="text-primary hover:underline">
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const name = language === "ar" ? category.nameAr : category.nameFr;
  const description = language === "ar" ? category.descriptionAr : category.descriptionFr;

  return (
    <div className="pb-16">
      {/* Category Banner */}
      <div className="relative w-full h-64 md:h-80 mb-8 flex items-center">
        <div className="absolute inset-0 z-0">
          <img
            src={category.imageUrl}
            alt={name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-white text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-white/80 mb-4">
            <Link href="/" className="hover:text-white transition-colors">{t("nav.home")}</Link>
            <ChevronRight className={isRtl ? "rotate-180 h-4 w-4" : "h-4 w-4"} />
            <Link href="/catalogue" className="hover:text-white transition-colors">{t("nav.catalog")}</Link>
            <ChevronRight className={isRtl ? "rotate-180 h-4 w-4" : "h-4 w-4"} />
            <span className="font-medium text-white">{name}</span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">{name}</h1>
          {description && (
            <p className="max-w-2xl mx-auto text-lg text-white/90">{description}</p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* Products Grid */}
        {isLoadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-muted/30 rounded-xl border border-border border-dashed">
            <h3 className="font-serif text-xl font-bold text-primary mb-2">Aucun produit</h3>
            <p className="text-muted-foreground">
              Cette catégorie ne contient actuellement aucun produit.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
