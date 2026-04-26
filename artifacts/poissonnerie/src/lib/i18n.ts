import { create } from "zustand";
import { persist } from "zustand/middleware";

type Language = "fr" | "ar";

interface I18nState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, variables?: Record<string, string | number>) => string;
}

const translations = {
  fr: {
    "nav.home": "Accueil",
    "nav.catalog": "Catalogue",
    "nav.categories": "Catégories",
    "nav.about": "À propos",
    "nav.contact": "Contact",
    "header.free_shipping": "Livraison gratuite à partir de 150 DT",
    "cart.title": "Panier",
    "cart.empty": "Votre panier est vide",
    "cart.checkout": "Passer commande",
    "auth.signin": "Connexion",
    "auth.signup": "Inscription",
    "auth.account": "Mon compte",
    "auth.signout": "Déconnexion",
    "footer.description": "Votre poissonnerie en ligne de confiance. Les meilleurs produits de la mer tunisienne, livrés chez vous.",
    "footer.quick_links": "Liens rapides",
    "footer.legal": "Légal",
    "footer.cgv": "Conditions générales de vente",
    "footer.privacy": "Politique de confidentialité",
    "footer.shipping": "Livraison & Retours",
    "footer.contact": "Nous contacter",
    "footer.copyright": "© {year} Poissonnerie Tunisie. Tous droits réservés.",
    "product.add_to_cart": "Ajouter au panier",
    "product.in_stock": "En stock",
    "product.out_of_stock": "Rupture de stock",
    "product.per_unit": "/ {unit}",
  },
  ar: {
    "nav.home": "الرئيسية",
    "nav.catalog": "الكتالوج",
    "nav.categories": "الفئات",
    "nav.about": "من نحن",
    "nav.contact": "اتصل بنا",
    "header.free_shipping": "توصيل مجاني ابتداءً من 150 د.ت",
    "cart.title": "سلة المشتريات",
    "cart.empty": "سلة المشتريات فارغة",
    "cart.checkout": "إتمام الطلب",
    "auth.signin": "تسجيل الدخول",
    "auth.signup": "إنشاء حساب",
    "auth.account": "حسابي",
    "auth.signout": "تسجيل الخروج",
    "footer.description": "متجر الأسماك الموثوق بك على الإنترنت. أفضل المنتجات البحرية التونسية، تصلك إلى باب منزلك.",
    "footer.quick_links": "روابط سريعة",
    "footer.legal": "قانوني",
    "footer.cgv": "شروط البيع العامة",
    "footer.privacy": "سياسة الخصوصية",
    "footer.shipping": "التوصيل والإرجاع",
    "footer.contact": "اتصل بنا",
    "footer.copyright": "© {year} مسمكة تونس. جميع الحقوق محفوظة.",
    "product.add_to_cart": "أضف إلى السلة",
    "product.in_stock": "متوفر",
    "product.out_of_stock": "نفذت الكمية",
    "product.per_unit": "/ {unit}",
  }
};

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      language: "fr",
      setLanguage: (language) => {
        set({ language });
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        document.documentElement.lang = language;
      },
      t: (key, variables) => {
        const lang = get().language;
        let text = translations[lang]?.[key as keyof typeof translations["fr"]] || key;
        
        if (variables) {
          Object.entries(variables).forEach(([k, v]) => {
            text = text.replace(`{${k}}`, String(v));
          });
        }
        
        return text;
      },
    }),
    {
      name: "pt-i18n-storage",
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";
          document.documentElement.lang = state.language;
        }
      },
    }
  )
);

export const useTranslation = () => {
  const { t, language } = useI18n();
  return { t, language, isRtl: language === "ar" };
};
