import { useSendContactMessage } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function Contact() {
  const { t } = useTranslation();
  const sendMessageMutation = useSendContactMessage();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageMutation.mutate({ data: formData }, {
      onSuccess: () => {
        toast.success("Message envoyé avec succès. Nous vous répondrons dans les plus brefs délais.");
        setFormData({ fullName: "", email: "", phone: "", subject: "", message: "" });
      },
      onError: () => {
        toast.error("Erreur lors de l'envoi du message. Veuillez réessayer.");
      }
    });
  };

  return (
    <div className="pb-16">
      {/* Banner */}
      <div className="bg-primary text-primary-foreground py-16 md:py-24 text-center">
        <div className="container mx-auto px-4">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">{t("nav.contact")}</h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto">
            Une question ? Une demande spécifique ? N'hésitez pas à nous contacter. 
            Notre équipe est à votre disposition.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 max-w-6xl mx-auto">
          
          {/* Contact Form */}
          <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
            <h2 className="font-serif text-2xl font-bold mb-6 text-primary">Envoyez-nous un message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Nom complet *</Label>
                <Input 
                  id="fullName" 
                  required 
                  value={formData.fullName}
                  onChange={e => setFormData({...formData, fullName: e.target.value})}
                  placeholder="Foulen Ben Foulen" 
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="contact@email.com" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="55 000 000" 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subject">Sujet *</Label>
                <Input 
                  id="subject" 
                  required 
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                  placeholder="Sujet de votre message" 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea 
                  id="message" 
                  required 
                  rows={6}
                  value={formData.message}
                  onChange={e => setFormData({...formData, message: e.target.value})}
                  placeholder="Comment pouvons-nous vous aider ?" 
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-bold bg-secondary text-secondary-foreground hover:bg-secondary/90 mt-4"
                disabled={sendMessageMutation.isPending}
              >
                {sendMessageMutation.isPending ? "Envoi en cours..." : "Envoyer le message"}
              </Button>
            </form>
          </div>
          
          {/* Info */}
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-2xl font-bold mb-6 text-primary">Informations pratiques</h2>
              <p className="text-muted-foreground mb-8">
                Nous sommes disponibles pour répondre à toutes vos questions concernant nos produits, vos commandes ou nos conditions de livraison.
              </p>
              
              <ul className="space-y-6">
                <li className="flex items-start gap-4">
                  <div className="bg-secondary/10 p-3 rounded-full text-secondary shrink-0">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Siège Social</h3>
                    <p className="text-muted-foreground mt-1">Port de Pêche, Zone Industrielle<br/>Mahdia 5100, Tunisie</p>
                  </div>
                </li>
                
                <li className="flex items-start gap-4">
                  <div className="bg-secondary/10 p-3 rounded-full text-secondary shrink-0">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Téléphone</h3>
                    <p className="text-muted-foreground mt-1" dir="ltr">+216 73 000 000</p>
                    <p className="text-muted-foreground" dir="ltr">+216 55 000 000 (WhatsApp)</p>
                  </div>
                </li>
                
                <li className="flex items-start gap-4">
                  <div className="bg-secondary/10 p-3 rounded-full text-secondary shrink-0">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Email</h3>
                    <p className="text-muted-foreground mt-1">contact@poissonnerie.tn</p>
                    <p className="text-muted-foreground">commandes@poissonnerie.tn</p>
                  </div>
                </li>
                
                <li className="flex items-start gap-4">
                  <div className="bg-secondary/10 p-3 rounded-full text-secondary shrink-0">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Horaires (Service Client)</h3>
                    <p className="text-muted-foreground mt-1">Lundi - Vendredi : 8h00 - 18h00</p>
                    <p className="text-muted-foreground">Samedi : 8h00 - 13h00</p>
                  </div>
                </li>
              </ul>
            </div>
            
            {/* Map Placeholder */}
            <div className="bg-muted rounded-2xl overflow-hidden h-64 border border-border flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Carte interactive (Placeholder)</p>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
