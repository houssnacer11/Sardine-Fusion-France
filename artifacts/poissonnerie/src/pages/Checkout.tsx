import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/lib/cart";
import { useTranslation } from "@/lib/i18n";
import { formatTnd } from "@/lib/format";
import { 
  useQuoteCart, 
  useCreateOrder, 
  useListMyAddresses,
  CreateOrderInputPaymentMethod 
} from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Show } from "@clerk/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditCard, Banknote, Building2, ShieldCheck, ChevronRight } from "lucide-react";
import { toast } from "sonner";

// Tunisian governorates list
const GOVERNORATES = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba", 
  "Kairouan", "Kasserine", "Kébili", "Kef", "Mahdia", "Manouba", "Médenine", 
  "Monastir", "Nabeul", "Sfax", "Sidi Bouzid", "Siliana", "Sousse", 
  "Tataouine", "Tozeur", "Tunis", "Zaghouan"
];

// Address form schema
const addressSchema = z.object({
  fullName: z.string().min(2, "Nom complet requis"),
  phone: z.string().regex(/^(?:\+216)?[0-9]{8}$/, "Numéro de téléphone invalide (8 chiffres)"),
  line1: z.string().min(5, "Adresse requise"),
  line2: z.string().optional(),
  city: z.string().min(2, "Ville requise"),
  governorate: z.string().min(1, "Gouvernorat requis"),
  postalCode: z.string().regex(/^[0-9]{4}$/, "Code postal invalide (4 chiffres)"),
});

type AddressFormValues = z.infer<typeof addressSchema>;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { t, language, isRtl } = useTranslation();
  const { items } = useCart();
  
  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">("new");
  const [paymentMethod, setPaymentMethod] = useState<CreateOrderInputPaymentMethod>("cash_on_delivery");
  const [saveAddress, setSaveAddress] = useState(false);
  
  // API Hooks
  const { data: addresses } = useListMyAddresses();
  const quoteMutation = useQuoteCart();
  const createOrderMutation = useCreateOrder();
  
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      governorate: "Tunis",
      postalCode: "",
    },
  });

  // Calculate quote based on current governorate
  const watchedGovernorate = form.watch("governorate");
  const { data: quote, isPending: isQuoting } = quoteMutation;

  useState(() => {
    if (items.length > 0) {
      quoteMutation.mutate({
        data: {
          items: items.map(item => ({ productId: item.productId, quantity: item.quantity })),
          governorate: watchedGovernorate
        }
      });
    }
  });

  // Re-quote if governorate changes
  useState(() => {
    if (items.length > 0 && watchedGovernorate) {
      quoteMutation.mutate({
        data: {
          items: items.map(item => ({ productId: item.productId, quantity: item.quantity })),
          governorate: watchedGovernorate
        }
      });
    }
  }, [watchedGovernorate, items]);

  // If cart empty, redirect
  if (items.length === 0) {
    setLocation("/panier");
    return null;
  }

  const onSubmit = (data: AddressFormValues) => {
    const isNewAddress = selectedAddressId === "new";
    
    const payload = {
      items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
      paymentMethod,
      ...(isNewAddress ? { shippingAddress: data } : { addressId: selectedAddressId }),
      // backend will handle saving address if we add support for it
    };

    createOrderMutation.mutate(
      { data: payload },
      {
        onSuccess: (order) => {
          if (paymentMethod === "card") {
            setLocation(`/paiement/${order.id}`);
          } else {
            // clear cart manually in a real app or rely on a success page to do it
            setLocation(`/commande/confirmation/${order.id}`);
          }
        },
        onError: (err) => {
          toast.error("Erreur lors de la création de la commande");
        }
      }
    );
  };

  return (
    <div className="bg-muted/10 min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="font-serif text-3xl font-bold text-primary mb-8">Finaliser la commande</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Checkout Form */}
          <div className="flex-1 space-y-8">
            
            {/* Step 1: Address */}
            <section className="bg-card rounded-2xl border border-border shadow-sm p-6 md:p-8">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                Adresse de livraison
              </h2>
              
              <Show when="signed-in">
                {addresses && addresses.length > 0 && (
                  <div className="mb-6 space-y-4">
                    <RadioGroup 
                      value={selectedAddressId} 
                      onValueChange={(val) => {
                        setSelectedAddressId(val);
                        if (val !== "new") {
                          const addr = addresses.find(a => a.id === val);
                          if (addr) {
                            form.reset({
                              fullName: addr.fullName,
                              phone: addr.phone,
                              line1: addr.line1,
                              line2: addr.line2 || "",
                              city: addr.city,
                              governorate: addr.governorate,
                              postalCode: addr.postalCode,
                            });
                          }
                        } else {
                          form.reset();
                        }
                      }}
                    >
                      {addresses.map((addr) => (
                        <div key={addr.id} className={`flex items-start space-x-3 border rounded-lg p-4 cursor-pointer transition-colors ${selectedAddressId === addr.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}>
                          <RadioGroupItem value={addr.id} id={`addr-${addr.id}`} className="mt-1" />
                          <Label htmlFor={`addr-${addr.id}`} className="flex-1 cursor-pointer">
                            <div className="font-bold">{addr.label} - {addr.fullName}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {addr.line1} {addr.line2 && `, ${addr.line2}`} <br/>
                              {addr.postalCode} {addr.city}, {addr.governorate} <br/>
                              {addr.phone}
                            </div>
                          </Label>
                        </div>
                      ))}
                      <div className={`flex items-center space-x-3 border rounded-lg p-4 cursor-pointer transition-colors ${selectedAddressId === "new" ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}>
                        <RadioGroupItem value="new" id="addr-new" />
                        <Label htmlFor="addr-new" className="cursor-pointer font-medium">Utiliser une nouvelle adresse</Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}
              </Show>

              <Show when="signed-out">
                <div className="mb-6 p-4 bg-primary/5 rounded-lg border border-primary/20 flex justify-between items-center">
                  <div className="text-sm">
                    Vous avez déjà un compte ?
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setLocation("/sign-in")}>
                    Se connecter
                  </Button>
                </div>
              </Show>

              {(selectedAddressId === "new" || !addresses || addresses.length === 0) && (
                <Form {...form}>
                  <form className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom et Prénom</FormLabel>
                            <FormControl>
                              <Input placeholder="Foulen Ben Foulen" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Téléphone</FormLabel>
                            <FormControl>
                              <Input placeholder="55 000 000" type="tel" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="line1"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Adresse (Rue, N°)</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: 12 Rue de la République" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="line2"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Complément d'adresse (Optionnel)</FormLabel>
                          <FormControl>
                            <Input placeholder="Appartement, étage, résidence..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="governorate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gouvernorat</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Sélectionner..." />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {GOVERNORATES.map(gov => (
                                  <SelectItem key={gov} value={gov}>{gov}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ville</FormLabel>
                            <FormControl>
                              <Input placeholder="Ex: La Marsa" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="postalCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Code Postal</FormLabel>
                            <FormControl>
                              <Input placeholder="Ex: 2070" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Show when="signed-in">
                      <div className="flex items-center space-x-2 pt-2">
                        <Checkbox 
                          id="saveAddress" 
                          checked={saveAddress} 
                          onCheckedChange={(c) => setSaveAddress(c as boolean)} 
                        />
                        <Label htmlFor="saveAddress" className="text-sm font-normal">
                          Enregistrer cette adresse pour mes prochaines commandes
                        </Label>
                      </div>
                    </Show>
                  </form>
                </Form>
              )}
            </section>

            {/* Step 2: Payment */}
            <section className="bg-card rounded-2xl border border-border shadow-sm p-6 md:p-8">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                Mode de paiement
              </h2>
              
              <RadioGroup value={paymentMethod} onValueChange={(val) => setPaymentMethod(val as CreateOrderInputPaymentMethod)}>
                <div className="space-y-4">
                  <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === "card" ? 'border-primary ring-1 ring-primary bg-primary/5' : 'hover:border-primary/50'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="card" id="pay-card" />
                        <Label htmlFor="pay-card" className="flex items-center gap-2 cursor-pointer font-bold text-base">
                          <CreditCard className="h-5 w-5 text-primary" />
                          Carte Bancaire en ligne
                        </Label>
                      </div>
                      <div className="flex gap-1">
                        <div className="w-8 h-5 bg-muted rounded border flex items-center justify-center text-[8px] font-bold">VISA</div>
                        <div className="w-8 h-5 bg-muted rounded border flex items-center justify-center text-[8px] font-bold">MC</div>
                      </div>
                    </div>
                    {paymentMethod === "card" && (
                      <div className="pl-7 mt-2 text-sm text-muted-foreground flex items-center gap-1">
                        <ShieldCheck className="h-4 w-4 text-green-600" />
                        Paiement 100% sécurisé via la passerelle monétique.
                      </div>
                    )}
                  </div>

                  <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === "cash_on_delivery" ? 'border-primary ring-1 ring-primary bg-primary/5' : 'hover:border-primary/50'}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="cash_on_delivery" id="pay-cod" />
                      <Label htmlFor="pay-cod" className="flex items-center gap-2 cursor-pointer font-bold text-base">
                        <Banknote className="h-5 w-5 text-primary" />
                        Paiement à la livraison
                      </Label>
                    </div>
                    {paymentMethod === "cash_on_delivery" && (
                      <div className="pl-7 mt-2 text-sm text-muted-foreground">
                        Payez en espèces lorsque le livreur vous remet votre commande.
                      </div>
                    )}
                  </div>

                  <div className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === "bank_transfer" ? 'border-primary ring-1 ring-primary bg-primary/5' : 'hover:border-primary/50'}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="bank_transfer" id="pay-bank" />
                      <Label htmlFor="pay-bank" className="flex items-center gap-2 cursor-pointer font-bold text-base">
                        <Building2 className="h-5 w-5 text-primary" />
                        Virement bancaire
                      </Label>
                    </div>
                    {paymentMethod === "bank_transfer" && (
                      <div className="pl-7 mt-2 text-sm text-muted-foreground">
                        Les instructions de virement vous seront envoyées après validation. La commande sera expédiée à réception du paiement.
                      </div>
                    )}
                  </div>
                </div>
              </RadioGroup>
            </section>
          </div>

          {/* Order Summary Sidebar */}
          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6 sticky top-24">
              <h2 className="font-serif text-xl font-bold text-primary mb-4 border-b pb-4">Résumé de la commande</h2>
              
              <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                {items.map(item => (
                  <div key={item.productId} className="flex justify-between items-start gap-4 text-sm">
                    <div className="flex gap-2">
                      <span className="font-bold">{item.quantity}x</span>
                      <span className="text-muted-foreground line-clamp-2">{language === "ar" ? item.nameAr : item.nameFr}</span>
                    </div>
                    <span className="font-medium shrink-0">{formatTnd(item.priceTnd * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {isQuoting ? (
                <div className="space-y-3 border-t pt-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-6 w-full" />
                </div>
              ) : quote ? (
                <div className="space-y-3 border-t pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Sous-total</span>
                    <span>{formatTnd(quote.subtotalTnd)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Livraison {watchedGovernorate && `(${watchedGovernorate})`}</span>
                    <span>
                      {quote.shippingTnd === 0 ? "Gratuite" : formatTnd(quote.shippingTnd)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-end border-t pt-3 mt-3">
                    <span className="font-bold">Total à payer</span>
                    <span className="font-bold text-2xl text-primary">{formatTnd(quote.totalTnd)}</span>
                  </div>
                </div>
              ) : null}

              <Button 
                className="w-full rounded-full h-14 text-lg font-bold bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-md mt-6"
                onClick={form.handleSubmit(onSubmit)}
                disabled={createOrderMutation.isPending || isQuoting}
              >
                {createOrderMutation.isPending ? "Traitement..." : "Confirmer la commande"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
