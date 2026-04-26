import { useGetLandingData } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { Link } from "wouter";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Truck, Anchor, Fish } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useRef } from "react";

export default function Home() {
  const { t, language, isRtl } = useTranslation();
  const { data: landingData, isLoading } = useGetLandingData();
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-12 pb-12">
        <Skeleton className="w-full h-[60vh] md:h-[80vh] rounded-none" />
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!landingData) return null;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Banners */}
      {landingData.heroBanners && landingData.heroBanners.length > 0 ? (
        <section className="w-full">
          <Carousel
            opts={{ loop: true, direction: isRtl ? "rtl" : "ltr" }}
            plugins={[plugin.current]}
            className="w-full"
          >
            <CarouselContent>
              {landingData.heroBanners.map((banner) => (
                <CarouselItem key={banner.id}>
                  <div className="relative w-full h-[60vh] md:h-[80vh] flex items-center">
                    <div className="absolute inset-0 z-0">
                      <img
                        src={banner.imageUrl}
                        alt={language === "ar" ? banner.titleAr : banner.titleFr}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-black/40" />
                    </div>
                    <div className="container mx-auto px-4 relative z-10 text-white">
                      <div className="max-w-2xl p-6 md:p-12 bg-black/20 backdrop-blur-sm rounded-xl border border-white/10">
                        <h1 className="font-serif font-bold text-4xl md:text-6xl mb-4 leading-tight text-white drop-shadow-md">
                          {language === "ar" ? banner.titleAr : banner.titleFr}
                        </h1>
                        <p className="text-lg md:text-xl mb-8 text-white/90 drop-shadow-sm font-medium">
                          {language === "ar" ? banner.subtitleAr : banner.subtitleFr}
                        </p>
                        <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold rounded-full px-8 text-lg shadow-lg">
                          <Link href={banner.ctaHref}>
                            {language === "ar" ? banner.ctaLabelAr : banner.ctaLabelFr}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-4 bg-white/20 hover:bg-white text-white hover:text-black border-none" />
            <CarouselNext className="right-4 bg-white/20 hover:bg-white text-white hover:text-black border-none" />
          </Carousel>
        </section>
      ) : (
        /* Fallback Hero if no banners from API */
        <section className="relative w-full h-[60vh] md:h-[70vh] flex items-center">
          <div className="absolute inset-0 z-0">
            <img
              src="/src/assets/images/hero-boat.png"
              alt="Hero"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/20" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-white">
            <div className="max-w-xl">
              <h1 className="font-serif font-bold text-4xl md:text-6xl mb-4 leading-tight text-white drop-shadow-lg">
                La mer, <br/>directement <br/>chez vous
              </h1>
              <p className="text-lg md:text-xl mb-8 text-white/90 font-medium">
                Poissons et fruits de mer frais péchés du jour sur les côtes tunisiennes.
              </p>
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold rounded-full px-8">
                <Link href="/catalogue">
                  Découvrir le catalogue
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Features Strip */}
      <section className="bg-primary text-primary-foreground py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center gap-3 p-2">
              <div className="bg-secondary/20 p-3 rounded-full text-secondary">
                <Fish className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm">Fraîcheur Garantie</h3>
              <p className="text-xs text-primary-foreground/70 hidden sm:block">Pêche du jour sélectionnée avec soin</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-2">
              <div className="bg-secondary/20 p-3 rounded-full text-secondary">
                <Anchor className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm">Traçabilité</h3>
              <p className="text-xs text-primary-foreground/70 hidden sm:block">Origine tunisienne certifiée</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-2">
              <div className="bg-secondary/20 p-3 rounded-full text-secondary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm">Paiement Sécurisé</h3>
              <p className="text-xs text-primary-foreground/70 hidden sm:block">En ligne ou à la livraison</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-2">
              <div className="bg-secondary/20 p-3 rounded-full text-secondary">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm">Livraison Rapide</h3>
              <p className="text-xs text-primary-foreground/70 hidden sm:block">Partout en Tunisie en camion frigo</p>
            </div>
          </div>
        </div>
      </section>

      {/* Top Categories */}
      {landingData.topCategories && landingData.topCategories.length > 0 && (
        <section className="py-16 container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-serif text-3xl font-bold text-primary mb-3">Nos Catégories</h2>
            <div className="w-16 h-1 bg-secondary mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
            {landingData.topCategories.slice(0, 6).map((cat) => (
              <Link key={cat.id} href={`/categorie/${cat.slug}`} className="group block text-center">
                <div className="rounded-full overflow-hidden aspect-square mb-4 border-4 border-background shadow-md group-hover:border-secondary transition-colors duration-300 mx-auto max-w-[160px]">
                  <img 
                    src={cat.imageUrl} 
                    alt={language === "ar" ? cat.nameAr : cat.nameFr} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-bold text-foreground group-hover:text-secondary transition-colors">
                  {language === "ar" ? cat.nameAr : cat.nameFr}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {landingData.featuredProducts && landingData.featuredProducts.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="font-serif text-3xl font-bold text-primary mb-3">Sélection du Pêcheur</h2>
                <div className="w-16 h-1 bg-secondary"></div>
              </div>
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link href="/catalogue">Voir tout</Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {landingData.featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            <div className="mt-8 text-center sm:hidden">
              <Button asChild variant="outline" className="w-full">
                <Link href="/catalogue">Voir tout le catalogue</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* On Sale Strip */}
      {landingData.onSale && landingData.onSale.length > 0 && (
        <section className="py-16 container mx-auto px-4">
          <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-6 md:p-10">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="font-serif text-3xl font-bold text-destructive mb-3">Promotions</h2>
                <div className="w-16 h-1 bg-destructive"></div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {landingData.onSale.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {landingData.newArrivals && landingData.newArrivals.length > 0 && (
        <section className="py-16 container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-serif text-3xl font-bold text-primary mb-3">Nouveautés</h2>
            <div className="w-16 h-1 bg-secondary mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {landingData.newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      
      {/* Newsletter */}
      <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
           {/* Abstract wave pattern or texture could go here */}
           <div className="w-full h-full bg-[url('/src/assets/images/hero-fish.png')] bg-cover bg-center mix-blend-overlay"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center max-w-2xl">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-white">Rejoignez notre Newsletter</h2>
          <p className="text-primary-foreground/80 mb-8">
            Recevez nos meilleures offres, les arrivages du jour et nos conseils de préparation directement dans votre boîte mail.
          </p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => { e.preventDefault(); }}>
            <input 
              type="email" 
              placeholder="Votre adresse email" 
              className="flex-1 px-4 py-3 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-secondary"
              required
            />
            <Button type="submit" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 py-3 h-auto font-bold shrink-0">
              S'inscrire
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
