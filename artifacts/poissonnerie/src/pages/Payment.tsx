import { useParams, Link } from "wouter";
import { useGetMyOrder, usePayOrder } from "@workspace/api-client-react";
import { formatTnd } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Payment() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId || "";
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  
  const { data: order, isLoading: isOrderLoading } = useGetMyOrder(orderId, {
    query: { enabled: !!orderId, queryKey: ['/api/me/orders', orderId] }
  });
  
  const payMutation = usePayOrder(orderId);

  const [cardData, setCardData] = useState({
    cardNumber: "",
    cardHolder: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: ""
  });

  const [isProcessing, setIsProcessing] = useState(false);

  // Simple formatting for card number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 16) value = value.slice(0, 16);
    // Add space every 4 digits
    value = value.replace(/(.{4})/g, "$1 ").trim();
    setCardData({ ...cardData, cardNumber: value });
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) value = value.slice(0, 4);
    
    if (value.length >= 2) {
      const month = value.slice(0, 2);
      const year = value.slice(2, 4);
      setCardData({ 
        ...cardData, 
        expiryMonth: month,
        expiryYear: year
      });
      // display as MM/YY
      e.target.value = `${month}${year ? '/' + year : ''}`;
    } else {
      setCardData({ ...cardData, expiryMonth: value, expiryYear: "" });
      e.target.value = value;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const plainCard = cardData.cardNumber.replace(/\s/g, "");
    if (plainCard.length < 13) {
      toast.error("Numéro de carte invalide");
      return;
    }
    
    setIsProcessing(true);
    
    // Simulate 3D secure delay
    setTimeout(() => {
      payMutation.mutate({
        data: {
          cardNumber: plainCard,
          cardHolder: cardData.cardHolder,
          expiryMonth: cardData.expiryMonth,
          expiryYear: cardData.expiryYear,
          cvv: cardData.cvv
        }
      }, {
        onSuccess: (res) => {
          if (res.success) {
            setLocation(`/commande/confirmation/${orderId}`);
          } else {
            toast.error(res.messageFr || "Erreur de paiement");
            setIsProcessing(false);
          }
        },
        onError: () => {
          toast.error("Une erreur s'est produite lors du paiement");
          setIsProcessing(false);
        }
      });
    }, 2000);
  };

  if (isOrderLoading) {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;
  }

  if (!order) {
    return <div className="min-h-screen flex items-center justify-center">Commande introuvable</div>;
  }

  if (order.paymentStatus === "paid") {
    setLocation(`/commande/confirmation/${orderId}`);
    return null;
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-xl">
        
        {isProcessing ? (
          <div className="bg-white p-12 rounded-2xl shadow-xl text-center space-y-6">
            <div className="mx-auto w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <h2 className="text-2xl font-bold text-primary">Connexion sécurisée...</h2>
            <p className="text-muted-foreground">Authentification 3D Secure en cours.<br/>Ne fermez pas cette page.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <Link href="/">
                <img src="/logo.png" alt="Logo" className="h-16 mx-auto mb-4" />
              </Link>
              <h1 className="text-2xl font-serif font-bold text-primary">Paiement Sécurisé</h1>
              <p className="text-muted-foreground">Commande {order.reference}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              {/* Payment Summary */}
              <div className="bg-primary text-primary-foreground p-6 text-center">
                <div className="text-primary-foreground/80 text-sm mb-1">Montant à payer</div>
                <div className="text-4xl font-bold">{formatTnd(order.totalTnd)}</div>
              </div>

              {/* Secure Form */}
              <div className="p-6 md:p-8">
                <div className="flex items-center justify-center gap-2 text-green-600 font-medium text-sm mb-6 bg-green-50 py-2 rounded-lg border border-green-100">
                  <Lock className="h-4 w-4" />
                  Connexion sécurisée SSL 256-bit
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="cardHolder">Titulaire de la carte</Label>
                    <Input 
                      id="cardHolder" 
                      required 
                      value={cardData.cardHolder}
                      onChange={(e) => setCardData({...cardData, cardHolder: e.target.value})}
                      placeholder="NOM PRENOM"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Numéro de carte</Label>
                    <div className="relative">
                      <Input 
                        id="cardNumber" 
                        required 
                        value={cardData.cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="0000 0000 0000 0000"
                        className="pl-10 font-mono tracking-widest text-lg"
                      />
                      <CreditCardIcon className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Date d'expiration</Label>
                      <Input 
                        id="expiry" 
                        required 
                        placeholder="MM/AA"
                        onChange={handleExpiryChange}
                        className="font-mono text-center tracking-widest text-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvv">Code de sécurité (CVV)</Label>
                      <Input 
                        id="cvv" 
                        required 
                        type="password"
                        maxLength={4}
                        value={cardData.cvv}
                        onChange={(e) => setCardData({...cardData, cvv: e.target.value.replace(/\D/g, "")})}
                        placeholder="***"
                        className="font-mono text-center tracking-widest text-lg"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg font-bold mt-4"
                  >
                    <ShieldCheck className="mr-2 h-5 w-5" />
                    Payer {formatTnd(order.totalTnd)}
                  </Button>
                </form>
                
                <div className="mt-8 text-center text-xs text-muted-foreground">
                  <p>Ceci est un environnement de démonstration.</p>
                  <p>Vos données bancaires ne sont pas enregistrées.</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CreditCardIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  );
}
