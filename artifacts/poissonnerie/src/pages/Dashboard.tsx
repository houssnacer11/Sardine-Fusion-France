import { Link, useLocation } from "wouter";
import { useGetMyDashboard } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { formatTnd } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser, useClerk } from "@clerk/react";
import { Package, MapPin, LogOut, ChevronRight, History } from "lucide-react";

export default function Dashboard() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const { t, language, isRtl } = useTranslation();
  
  const { data: dashboard, isLoading } = useGetMyDashboard({
    query: { queryKey: ['/api/me/dashboard'] }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered": return "bg-green-100 text-green-800 border-green-200";
      case "cancelled": return "bg-red-100 text-red-800 border-red-200";
      case "shipped": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-amber-100 text-amber-800 border-amber-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending_payment": return "En attente de paiement";
      case "paid": return "Payée";
      case "processing": return "En préparation";
      case "shipped": return "Expédiée";
      case "delivered": return "Livrée";
      case "cancelled": return "Annulée";
      default: return status;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl font-bold text-primary mb-8">Mon Espace</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-64 shrink-0">
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden sticky top-24">
            <div className="p-6 border-b border-border bg-muted/30 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full mx-auto flex items-center justify-center text-primary font-bold text-2xl mb-4">
                {user?.firstName?.[0] || user?.emailAddresses[0]?.emailAddress[0].toUpperCase() || "U"}
              </div>
              <h2 className="font-bold text-lg line-clamp-1">{user?.fullName || user?.emailAddresses[0]?.emailAddress}</h2>
              <p className="text-sm text-muted-foreground truncate">{user?.emailAddresses[0]?.emailAddress}</p>
            </div>
            
            <nav className="p-2 flex flex-col gap-1">
              <Button variant="ghost" className="justify-start font-medium bg-muted/50" asChild>
                <Link href="/compte">
                  <History className="mr-3 h-5 w-5" />
                  Tableau de bord
                </Link>
              </Button>
              <Button variant="ghost" className="justify-start font-medium" asChild>
                <Link href="/compte/commandes">
                  <Package className="mr-3 h-5 w-5" />
                  Mes commandes
                </Link>
              </Button>
              <Button variant="ghost" className="justify-start font-medium" asChild>
                <Link href="/compte/adresses">
                  <MapPin className="mr-3 h-5 w-5" />
                  Mes adresses
                </Link>
              </Button>
              <Button 
                variant="ghost" 
                className="justify-start text-destructive hover:text-destructive hover:bg-destructive/10 mt-4"
                onClick={() => signOut(() => setLocation("/"))}
              >
                <LogOut className="mr-3 h-5 w-5" />
                Déconnexion
              </Button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-8">
          {/* Stats */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
          ) : dashboard && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                <div className="text-muted-foreground text-sm mb-1">Commandes</div>
                <div className="text-3xl font-bold text-primary">{dashboard.totalOrders}</div>
              </div>
              <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                <div className="text-muted-foreground text-sm mb-1">Total dépensé</div>
                <div className="text-3xl font-bold text-primary">{formatTnd(dashboard.totalSpentTnd)}</div>
              </div>
              <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                <div className="text-muted-foreground text-sm mb-1">Points fidélité</div>
                <div className="text-3xl font-bold text-secondary">{dashboard.loyaltyPoints}</div>
              </div>
            </div>
          )}

          {/* Recent Orders */}
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
              <h2 className="font-serif font-bold text-xl">Dernières commandes</h2>
              <Link href="/compte/commandes" className="text-sm font-medium text-primary hover:underline">
                Voir tout
              </Link>
            </div>
            
            <div className="p-0">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : dashboard?.recentOrders && dashboard.recentOrders.length > 0 ? (
                <div className="divide-y divide-border">
                  {dashboard.recentOrders.map(order => (
                    <Link key={order.id} href={`/compte/commandes/${order.id}`} className="block hover:bg-muted/30 transition-colors">
                      <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="font-bold text-lg mb-1">#{order.reference}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                              day: 'numeric', month: 'long', year: 'numeric'
                            })} • {order.items.length} produit(s)
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between md:justify-end gap-6 md:w-1/2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                          <div className="font-bold text-lg whitespace-nowrap">
                            {formatTnd(order.totalTnd)}
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground hidden md:block shrink-0" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>Vous n'avez pas encore passé de commande.</p>
                  <Button asChild className="mt-4" variant="outline">
                    <Link href="/catalogue">Découvrir nos produits</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
