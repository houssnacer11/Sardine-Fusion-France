import { useCart } from "@/lib/cart";
import { useTranslation } from "@/lib/i18n";
import { formatTnd } from "@/lib/format";
import { useQuoteCart } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "wouter";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Cart() {
  const { t, language, isRtl } = useTranslation();
  const { items, updateQuantity, removeItem } = useCart();
  const [, setLocation] = useLocation();
  const [couponCode, setCouponCode] = useState("");
  
  const quoteMutation = useQuoteCart();
  const { data: quote, isPending: isQuoting } = quoteMutation;

  // Whenever items change, fetch an updated quote
  useEffect(() => {
    if (items.length > 0) {
      quoteMutation.mutate({
        data: {
          items: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          }))
        }
      });
    }
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl text-center">
        <div className="bg-muted w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary mb-4">{t("cart.empty")}</h1>
        <p className="text-muted-foreground mb-8">
          Votre panier est vide. Découvrez nos produits frais et ajoutez-les pour passer commande.
        </p>
        <Button asChild size="lg" className="rounded-full px-8">
          <Link href="/catalogue">Continuer mes achats</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary mb-8">
        {t("cart.title")}
      </h1>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Cart Items */}
        <div className="flex-1 space-y-6">
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            {/* Desktop Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-border bg-muted/30 text-sm font-medium text-muted-foreground">
              <div className="col-span-6">Produit</div>
              <div className="col-span-2 text-center">Prix</div>
              <div className="col-span-2 text-center">Quantité</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {/* Items List */}
            <div className="divide-y divide-border">
              {items.map((item) => (
                <div key={item.productId} className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="col-span-1 md:col-span-6 flex gap-4 items-center">
                    <Link href={`/produit/${item.slug}`} className="shrink-0">
                      <img 
                        src={item.imageUrl} 
                        alt={language === "ar" ? item.nameAr : item.nameFr} 
                        className="w-20 h-20 md:w-24 md:h-24 rounded-lg object-cover border border-border"
                      />
                    </Link>
                    <div className="flex flex-col">
                      <Link href={`/produit/${item.slug}`} className="font-bold text-foreground hover:text-primary transition-colors line-clamp-2">
                        {language === "ar" ? item.nameAr : item.nameFr}
                      </Link>
                      <span className="text-sm text-muted-foreground mt-1">
                        Unité: {item.unit}
                      </span>
                      {/* Mobile Price */}
                      <div className="md:hidden font-bold text-primary mt-2">
                        {formatTnd(item.priceTnd)}
                      </div>
                    </div>
                  </div>

                  {/* Desktop Price */}
                  <div className="hidden md:block col-span-2 text-center font-medium">
                    {formatTnd(item.priceTnd)}
                  </div>

                  {/* Quantity Control */}
                  <div className="col-span-1 md:col-span-2 flex justify-between md:justify-center items-center">
                    <div className="flex items-center border border-input rounded-full bg-background overflow-hidden h-9">
                      <button 
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-full flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <div className="w-10 text-center font-bold text-sm">
                        {item.quantity}
                      </div>
                      <button 
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-8 h-full flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    
                    {/* Mobile Remove */}
                    <button 
                      onClick={() => removeItem(item.productId)}
                      className="md:hidden text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Total & Desktop Remove */}
                  <div className="col-span-1 md:col-span-2 flex justify-between md:justify-end items-center">
                    <div className="md:hidden text-sm text-muted-foreground">Total:</div>
                    <div className="font-bold text-lg">
                      {formatTnd(item.priceTnd * item.quantity)}
                    </div>
                    <button 
                      onClick={() => removeItem(item.productId)}
                      className="hidden md:flex ml-4 text-muted-foreground hover:text-destructive transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-96 shrink-0">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6 sticky top-24">
            <h2 className="font-serif text-2xl font-bold text-primary mb-6">Récapitulatif</h2>
            
            {isQuoting && !quote ? (
              <div className="space-y-4 mb-6">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-8 w-full mt-4" />
              </div>
            ) : quote ? (
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Sous-total</span>
                  <span>{formatTnd(quote.subtotalTnd)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Livraison</span>
                  <span>
                    {quote.shippingTnd === 0 ? (
                      <span className="text-secondary font-medium">Gratuite</span>
                    ) : (
                      formatTnd(quote.shippingTnd)
                    )}
                  </span>
                </div>
                {quote.discountTnd > 0 && (
                  <div className="flex justify-between text-destructive">
                    <span>Remise</span>
                    <span>-{formatTnd(quote.discountTnd)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-muted-foreground/80">
                  <span>TVA incluse</span>
                  <span>{formatTnd(quote.vatTnd)}</span>
                </div>
                
                <div className="pt-4 border-t border-border mt-4">
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-3xl text-primary">{formatTnd(quote.totalTnd)}</span>
                  </div>
                </div>
                
                {/* Warnings if any */}
                {quote.warnings && quote.warnings.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg text-sm mt-4">
                    <ul className="list-disc pl-4 space-y-1">
                      {quote.warnings.map((warning, idx) => (
                        <li key={idx}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-4">
                Calcul en cours...
              </div>
            )}

            <Button 
              className="w-full rounded-full h-14 text-lg font-bold bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-md group"
              onClick={() => setLocation("/commande")}
              disabled={isQuoting || !quote || (quote?.warnings?.length ?? 0) > 0}
            >
              {t("cart.checkout")}
              <ArrowRight className={cn("ml-2 h-5 w-5 transition-transform group-hover:translate-x-1", isRtl && "rotate-180")} />
            </Button>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              Paiement 100% sécurisé
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
