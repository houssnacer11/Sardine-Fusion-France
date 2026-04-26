import { Link, useParams } from "wouter";
import { useGetMyOrder } from "@workspace/api-client-react";
import { formatTnd } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronRight, Package, Home } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/lib/cart";

export default function OrderConfirmation() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId || "";
  const { t, language, isRtl } = useTranslation();
  const { clearCart } = useCart();
  
  const { data: order, isLoading } = useGetMyOrder(orderId, {
    query: { enabled: !!orderId, queryKey: ['/api/me/orders', orderId] }
  });

  // Clear cart when order is confirmed
  useEffect(() => {
    if (order && order.paymentStatus === "paid" || order?.paymentMethod === "cash_on_delivery" || order?.paymentMethod === "bank_transfer") {
      clearCart();
    }
  }, [order, clearCart]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;
  }

  if (!order) {
    return <div className="min-h-screen flex items-center justify-center">Commande introuvable</div>;
  }

  return (
    <div className="bg-muted/10 min-h-[70vh] py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-card rounded-2xl border border-border shadow-sm p-8 md:p-12 text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary mb-4">
            Merci pour votre commande !
          </h1>
          
          <p className="text-lg text-muted-foreground mb-8">
            Votre commande <span className="font-bold text-foreground">#{order.reference}</span> a bien été enregistrée.
          </p>

          <div className="bg-muted/30 rounded-xl p-6 text-left mb-8">
            <h2 className="font-bold text-lg mb-4 border-b border-border pb-2">Récapitulatif de livraison</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="text-muted-foreground mb-1">Adresse de livraison</h3>
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.line1}</p>
                {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                <p>{order.shippingAddress.postalCode} {order.shippingAddress.city}, {order.shippingAddress.governorate}</p>
                <p>{order.shippingAddress.phone}</p>
              </div>
              <div>
                <h3 className="text-muted-foreground mb-1">Informations</h3>
                <p><span className="text-muted-foreground">Mode de paiement:</span> <br/>
                  <span className="font-medium">
                    {order.paymentMethod === "card" ? "Carte Bancaire" : 
                     order.paymentMethod === "cash_on_delivery" ? "Paiement à la livraison" : "Virement Bancaire"}
                  </span>
                </p>
                <p className="mt-2"><span className="text-muted-foreground">Total:</span> <br/>
                  <span className="font-bold text-lg text-primary">{formatTnd(order.totalTnd)}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="rounded-full">
              <Link href={`/compte/commandes/${order.id}`}>
                <Package className="mr-2 h-5 w-5" />
                Suivre ma commande
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link href="/catalogue">
                <Home className="mr-2 h-5 w-5" />
                Continuer mes achats
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
