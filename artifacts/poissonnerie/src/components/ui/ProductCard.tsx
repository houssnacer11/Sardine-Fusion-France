import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { formatTnd } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { t, language } = useTranslation();
  const { addItem } = useCart();

  const name = language === "ar" ? product.nameAr : product.nameFr;
  const description = language === "ar" ? product.shortDescriptionAr : product.shortDescriptionFr;
  const categoryName = language === "ar" ? product.categoryNameAr : product.categoryNameFr;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation since it's inside a Link
    if (!product.inStock) return;
    
    addItem({
      productId: product.id,
      slug: product.slug,
      nameFr: product.nameFr,
      nameAr: product.nameAr,
      imageUrl: product.imageUrl,
      unit: product.unit,
      priceTnd: product.priceTnd,
      quantity: 1
    });
    
    toast.success(
      language === "ar" 
        ? "تمت الإضافة إلى سلة المشتريات" 
        : "Ajouté au panier",
      { description: name }
    );
  };

  return (
    <Link href={`/produit/${product.slug}`} className="group block">
      <div className="bg-card rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-all duration-300 h-full flex flex-col">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-muted/30">
          <img 
            src={product.imageUrl} 
            alt={name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* Badges */}
          <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-2 pointer-events-none">
            {product.isNew && (
              <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-sm shadow-sm">
                Nouveau
              </span>
            )}
            {product.isOnSale && (
              <span className="bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-sm shadow-sm">
                Promo
              </span>
            )}
            {!product.inStock && (
              <span className="bg-muted-foreground text-white text-xs font-bold px-2 py-1 rounded-sm shadow-sm ml-auto">
                {t("product.out_of_stock")}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">
            {categoryName}
          </div>
          <h3 className="font-serif font-bold text-lg leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
            {name}
          </h3>
          
          <div className="mt-auto pt-4 flex items-end justify-between gap-2">
            <div className="flex flex-col">
              {product.compareAtPriceTnd && product.compareAtPriceTnd > product.priceTnd && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatTnd(product.compareAtPriceTnd)}
                </span>
              )}
              <div className="flex items-baseline gap-1">
                <span className="font-bold text-lg text-primary">{formatTnd(product.priceTnd)}</span>
                <span className="text-xs text-muted-foreground">
                  {t("product.per_unit", { unit: product.unit })}
                </span>
              </div>
            </div>
            
            <Button 
              size="sm" 
              className="rounded-full shrink-0 shadow-sm"
              disabled={!product.inStock}
              onClick={handleAddToCart}
              aria-label={t("product.add_to_cart")}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
