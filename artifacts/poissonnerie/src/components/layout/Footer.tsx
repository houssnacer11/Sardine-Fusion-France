import { Link } from "wouter";
import { useTranslation } from "@/lib/i18n";
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  const { t, isRtl } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8 border-t-4 border-secondary">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Logo" className="h-12 bg-white rounded-md p-1" />
              <span className="font-serif font-bold text-2xl">Poissonnerie</span>
            </div>
            <p className="text-primary-foreground/80 text-sm leading-relaxed max-w-sm">
              {t("footer.description")}
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="hover:text-secondary transition-colors" aria-label="Facebook">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-secondary transition-colors" aria-label="Instagram">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-secondary transition-colors" aria-label="Twitter">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif font-semibold text-lg mb-4 text-white">{t("footer.quick_links")}</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li><Link href="/catalogue" className="hover:text-secondary transition-colors">{t("nav.catalog")}</Link></li>
              <li><Link href="/a-propos" className="hover:text-secondary transition-colors">{t("nav.about")}</Link></li>
              <li><Link href="/contact" className="hover:text-secondary transition-colors">{t("nav.contact")}</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-serif font-semibold text-lg mb-4 text-white">{t("footer.legal")}</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li><Link href="/conditions" className="hover:text-secondary transition-colors">{t("footer.cgv")}</Link></li>
              <li><Link href="/confidentialite" className="hover:text-secondary transition-colors">{t("footer.privacy")}</Link></li>
              <li><Link href="/livraison" className="hover:text-secondary transition-colors">{t("footer.shipping")}</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-serif font-semibold text-lg mb-4 text-white">{t("footer.contact")}</h3>
            <ul className="space-y-3 text-sm text-primary-foreground/80">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-secondary" />
                <span>Port de Pêche, Mahdia 5100, Tunisie</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-secondary" />
                <span dir="ltr">+216 73 000 000</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-secondary" />
                <span>contact@poissonnerie.tn</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-primary-foreground/20 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-primary-foreground/60">
          <p>{t("footer.copyright", { year: currentYear })}</p>
          <div className="flex gap-4 items-center">
            {/* Payment Method Icons Placeholder */}
            <div className="flex gap-2">
              <span className="font-bold border rounded px-2 py-1 opacity-70">VISA</span>
              <span className="font-bold border rounded px-2 py-1 opacity-70">MC</span>
              <span className="font-bold border rounded px-2 py-1 opacity-70">C.O.D.</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
