import { Link, useLocation } from "wouter";
import { useI18n, useTranslation } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { ShoppingCart, User, Menu, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Show, useClerk } from "@clerk/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { cn } from "@/lib/format";
import { useListCategories } from "@workspace/api-client-react";

export function Header() {
  const { t, language, isRtl } = useTranslation();
  const { setLanguage } = useI18n();
  const { getItemCount } = useCart();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: categories } = useListCategories();

  const toggleLanguage = () => {
    setLanguage(language === "fr" ? "ar" : "fr");
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-border">
      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground text-xs py-2 text-center font-medium">
        {t("header.free_shipping")}
      </div>

      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Poissonnerie Tunisie" className="h-10 w-auto" />
            <span className="font-serif font-bold text-xl hidden sm:inline-block text-primary">
              Poissonnerie
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-primary transition-colors">
              {t("nav.home")}
            </Link>
            <Link href="/catalogue" className="hover:text-primary transition-colors">
              {t("nav.catalog")}
            </Link>
            
            <DropdownMenu>
              <DropdownMenuTrigger className="hover:text-primary transition-colors flex items-center gap-1 outline-none">
                {t("nav.categories")}
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isRtl ? "end" : "start"} className="w-48">
                {categories?.map((cat) => (
                  <DropdownMenuItem key={cat.id} onClick={() => setLocation(`/categorie/${cat.slug}`)}>
                    {language === "ar" ? cat.nameAr : cat.nameFr}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/a-propos" className="hover:text-primary transition-colors">
              {t("nav.about")}
            </Link>
            <Link href="/contact" className="hover:text-primary transition-colors">
              {t("nav.contact")}
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleLanguage} className="font-medium">
              {language === "fr" ? "عربي" : "FR"}
            </Button>

            <Show when="signed-out">
              <div className="hidden sm:flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setLocation("/sign-in")}>
                  {t("auth.signin")}
                </Button>
                <Button size="sm" onClick={() => setLocation("/sign-up")}>
                  {t("auth.signup")}
                </Button>
              </div>
            </Show>

            <Show when="signed-in">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setLocation("/compte")}>
                    {t("auth.account")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => signOut()}>
                    {t("auth.signout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Show>

            <Button variant="ghost" size="icon" className="relative" onClick={() => setLocation("/panier")}>
              <ShoppingCart className="h-5 w-5" />
              {getItemCount() > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-white">
                  {getItemCount()}
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-background md:hidden">
          <div className="flex flex-col h-full">
            <div className="flex h-16 items-center justify-between px-4 border-b">
              <span className="font-serif font-bold text-xl text-primary">Poissonnerie</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 text-lg">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>{t("nav.home")}</Link>
              <Link href="/catalogue" onClick={() => setMobileMenuOpen(false)}>{t("nav.catalog")}</Link>
              <div className="font-bold mt-4">{t("nav.categories")}</div>
              <div className="pl-4 flex flex-col gap-2 border-l border-border ml-2">
                {categories?.map((cat) => (
                  <Link key={cat.id} href={`/categorie/${cat.slug}`} onClick={() => setMobileMenuOpen(false)}>
                    {language === "ar" ? cat.nameAr : cat.nameFr}
                  </Link>
                ))}
              </div>
              <Link href="/a-propos" className="mt-4" onClick={() => setMobileMenuOpen(false)}>{t("nav.about")}</Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>{t("nav.contact")}</Link>
              
              <Show when="signed-out">
                <div className="mt-auto flex flex-col gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => { setLocation("/sign-in"); setMobileMenuOpen(false); }}>
                    {t("auth.signin")}
                  </Button>
                  <Button onClick={() => { setLocation("/sign-up"); setMobileMenuOpen(false); }}>
                    {t("auth.signup")}
                  </Button>
                </div>
              </Show>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
