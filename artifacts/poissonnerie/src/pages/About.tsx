import { useTranslation } from "@/lib/i18n";
import { Link } from "wouter";

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="pb-16">
      {/* Banner */}
      <div className="relative w-full h-[50vh] flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <img
            src="/src/assets/images/hero-boat.png"
            alt="À propos"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center text-white">
          <h1 className="font-serif text-4xl md:text-6xl font-bold mb-4">Notre Histoire</h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto font-medium">
            De la mer à votre table, la passion du poisson frais.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto space-y-24">
          
          {/* Section 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 space-y-6">
              <h2 className="font-serif text-3xl font-bold text-primary">L'Héritage d'une Tradition</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Née sur les côtes de Mahdia, Poissonnerie Tunisie est avant tout une histoire de passionnés. Depuis plusieurs générations, nos partenaires pêcheurs sillonnent la Méditerranée pour rapporter les meilleurs trésors marins.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Notre mission : moderniser l'accès au poisson frais tout en préservant le savoir-faire artisanal et le respect de la ressource. Nous créons le pont direct entre le bateau et votre cuisine.
              </p>
            </div>
            <div className="order-1 md:order-2">
              <div className="aspect-square rounded-2xl overflow-hidden shadow-lg border border-border">
                <img 
                  src="/src/assets/images/hero-sardines.png" 
                  alt="Préparation" 
                  className="w-full h-full object-cover" 
                />
              </div>
            </div>
          </div>
          
          {/* Section 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="aspect-square rounded-2xl overflow-hidden shadow-lg border border-border">
                <img 
                  src="/src/assets/images/hero-fish.png" 
                  alt="Poissons frais" 
                  className="w-full h-full object-cover" 
                />
              </div>
            </div>
            <div className="space-y-6">
              <h2 className="font-serif text-3xl font-bold text-primary">Une Qualité Intransigeante</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                La fraîcheur ne fait pas de compromis. Chaque poisson, chaque coquillage qui arrive dans notre atelier est rigoureusement sélectionné et contrôlé.
              </p>
              <ul className="space-y-4 mt-6">
                <li className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center shrink-0 font-bold mt-1">1</div>
                  <div>
                    <h4 className="font-bold text-foreground text-lg">Pêche responsable</h4>
                    <p className="text-muted-foreground">Nous privilégions les méthodes de pêche artisanales qui respectent les fonds marins.</p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center shrink-0 font-bold mt-1">2</div>
                  <div>
                    <h4 className="font-bold text-foreground text-lg">Circuit ultra-court</h4>
                    <p className="text-muted-foreground">Moins de 24h entre la criée et la préparation de votre commande.</p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center shrink-0 font-bold mt-1">3</div>
                  <div>
                    <h4 className="font-bold text-foreground text-lg">Chaîne du froid garantie</h4>
                    <p className="text-muted-foreground">Préparation en atelier réfrigéré et livraison en camions frigorifiques homologués.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
