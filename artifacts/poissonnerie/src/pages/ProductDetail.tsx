import { useParams, Link } from "wouter";
import { useGetProductBySlug } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { formatTnd, cn } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronRight, ShoppingCart, Minus, Plus, ShieldCheck, Truck, Droplets } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ProductCard } from "@/components/ui/ProductCard";

export default function ProductDetail() {
  const params = useParams<{ slug: string }>();
  const { t, language, isRtl } = useTranslation();
  const { addItem } = useCart();
  
  const { data: product, isLoading } = useGetProductBySlug(params.slug || "");
  
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Produit non trouvé</h1>
        <Link href="/catalogue" className="text-primary hover:underline">
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const name = language === "ar" ? product.nameAr : product.nameFr;
  const description = language === "ar" ? product.descriptionAr : product.descriptionFr;
  const categoryName = language === "ar" ? product.categoryNameAr : product.categoryNameFr;
  
  const images = [product.imageUrl, ...(product.gallery || [])].filter(Boolean);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    
    addItem({
      productId: product.id,
      slug: product.slug,
      nameFr: product.nameFr,
      nameAr: product.nameAr,
      imageUrl: product.imageUrl,
      unit: product.unit,
      priceTnd: product.priceTnd,
      quantity
    });
    
    toast.success(
      language === "ar" 
        ? "تمت الإضافة إلى سلة المشتريات" 
        : "Ajouté au panier",
      { description: `${quantity} × ${name}` }
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8 overflow-x-auto whitespace-nowrap pb-2">
        <Link href="/" className="hover:text-primary transition-colors">{t("nav.home")}</Link>
        <ChevronRight className={isRtl ? "rotate-180 h-4 w-4" : "h-4 w-4"} />
        <Link href="/catalogue" className="hover:text-primary transition-colors">{t("nav.catalog")}</Link>
        <ChevronRight className={isRtl ? "rotate-180 h-4 w-4" : "h-4 w-4"} />
        <Link href={`/categorie/${product.categorySlug}`} className="hover:text-primary transition-colors">{categoryName}</Link>
        <ChevronRight className={isRtl ? "rotate-180 h-4 w-4" : "h-4 w-4"} />
        <span className="font-medium text-foreground">{name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 mb-16">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden border border-border bg-muted/20 relative">
            <img 
              src={images[activeImage]} 
              alt={name} 
              className="w-full h-full object-cover"
            />
            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {product.isNew && (
                <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded shadow-sm inline-block w-max">
                  Nouveau
                </span>
              )}
              {product.isOnSale && (
                <span className="bg-destructive text-destructive-foreground text-xs font-bold px-3 py-1.5 rounded shadow-sm inline-block w-max">
                  Promo
                </span>
              )}
            </div>
          </div>
          
          {images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={cn(
                    "relative aspect-square w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all",
                    activeImage === idx ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <img src={img} alt={`${name} ${idx+1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-2">
            <Link href={`/categorie/${product.categorySlug}`} className="text-secondary font-bold text-sm tracking-wider uppercase">
              {categoryName}
            </Link>
          </div>
          
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-4 leading-tight">
            {name}
          </h1>
          
          <div className="flex items-end gap-4 mb-6">
            <div className="flex flex-col">
              {product.compareAtPriceTnd && product.compareAtPriceTnd > product.priceTnd && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatTnd(product.compareAtPriceTnd)}
                </span>
              )}
              <div className="flex items-baseline gap-2">
                <span className="font-bold text-3xl text-primary">{formatTnd(product.priceTnd)}</span>
                <span className="text-muted-foreground text-lg">
                  {t("product.per_unit", { unit: product.unit })}
                </span>
              </div>
            </div>
            
            {!product.inStock && (
              <span className="bg-muted text-muted-foreground font-bold px-3 py-1 rounded-full text-sm mb-1">
                {t("product.out_of_stock")}
              </span>
            )}
          </div>
          
          <div className="prose prose-sm md:prose-base prose-slate mb-8 max-w-none text-muted-foreground">
            <p>{description}</p>
          </div>
          
          {/* Purchase Actions */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm mb-8 space-y-6">
            {product.inStock ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="font-medium">Quantité :</div>
                  <div className="flex items-center border border-input rounded-full bg-background overflow-hidden h-10 w-32">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-full flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground"
                      aria-label="Diminuer la quantité"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <div className="flex-1 text-center font-bold">
                      {quantity}
                    </div>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground"
                      aria-label="Augmenter la quantité"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <div className="text-sm text-muted-foreground">Total :</div>
                  <div className="font-bold text-xl">{formatTnd(product.priceTnd * quantity)}</div>
                </div>
                
                <Button 
                  size="lg" 
                  className="w-full rounded-full h-14 text-lg font-bold shadow-md bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {t("product.add_to_cart")}
                </Button>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-muted-foreground mb-4">Ce produit est actuellement indisponible.</p>
                <Button variant="outline" className="w-full" disabled>
                  Rupture de stock
                </Button>
              </div>
            )}
          </div>
          
          {/* Trust badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-border pt-8 mt-auto">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-full text-primary shrink-0">
                <Droplets className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium">Fraîcheur garantie</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-full text-primary shrink-0">
                <Truck className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium">Camion réfrigéré</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-full text-primary shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium">Paiement sécurisé</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Product Details Tabs (simplified as stacked sections for better flow) */}
      <div className="max-w-4xl mx-auto space-y-12 mb-16">
        {((language === "fr" && product.ingredientsFr) || (language === "ar" && product.ingredientsAr)) && (
          <section className="bg-muted/30 p-6 md:p-8 rounded-2xl border border-border">
            <h3 className="font-serif text-2xl font-bold text-primary mb-4">Ingrédients & Origine</h3>
            <p className="text-muted-foreground leading-relaxed">
              {language === "ar" ? product.ingredientsAr : product.ingredientsFr}
            </p>
            {product.origin && (
              <p className="mt-4 font-medium">Origine : {product.origin}</p>
            )}
          </section>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {((language === "fr" && product.storageInstructionsFr) || (language === "ar" && product.storageInstructionsAr)) && (
            <section className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm">
              <h3 className="font-serif text-xl font-bold text-primary mb-4">Conservation</h3>
              <p className="text-muted-foreground leading-relaxed">
                {language === "ar" ? product.storageInstructionsAr : product.storageInstructionsFr}
              </p>
            </section>
          )}
          
          {((language === "fr" && product.preparationTipsFr) || (language === "ar" && product.preparationTipsAr)) && (
            <section className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm">
              <h3 className="font-serif text-xl font-bold text-primary mb-4">Conseils de préparation</h3>
              <p className="text-muted-foreground leading-relaxed">
                {language === "ar" ? product.preparationTipsAr : product.preparationTipsFr}
              </p>
            </section>
          )}
        </div>
      </div>
      
      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <section className="border-t border-border pt-16">
          <h2 className="font-serif text-3xl font-bold text-primary mb-8 text-center">Vous aimerez aussi</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {product.relatedProducts.slice(0, 4).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
