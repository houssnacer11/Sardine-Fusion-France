import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { useTranslation } from "@/lib/i18n";
import { ProductCard } from "@/components/ui/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Search, Filter, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Catalogue() {
  const { t, language, isRtl } = useTranslation();
  
  // Filters state
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [inStockOnly, setInStockOnly] = useState(false);

  // Apply debounced search
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedSearch(search);
  };

  const { data: products, isLoading: isLoadingProducts } = useListProducts({
    search: debouncedSearch || undefined,
    category: category !== "all" ? category : undefined,
    sort: sort as any,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    inStock: inStockOnly ? true : undefined,
  });

  const { data: categories } = useListCategories();

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("all");
    setSort("newest");
    setPriceRange([0, 500]);
    setInStockOnly(false);
  };

  const activeFiltersCount = (category !== "all" ? 1 : 0) + 
                             (debouncedSearch ? 1 : 0) + 
                             (priceRange[0] > 0 || priceRange[1] < 500 ? 1 : 0) + 
                             (inStockOnly ? 1 : 0);

  const FilterContent = () => (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="font-semibold">{t("nav.categories")}</h3>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger>
            <SelectValue placeholder="Toutes les catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les catégories</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.slug}>
                {language === "ar" ? cat.nameAr : cat.nameFr}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold">Prix (DT)</h3>
        <Slider
          defaultValue={[0, 500]}
          max={500}
          step={5}
          value={[priceRange[0], priceRange[1]]}
          onValueChange={(val) => setPriceRange([val[0], val[1]])}
          className="my-4"
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{priceRange[0]} DT</span>
          <span>{priceRange[1]} DT</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="in-stock" className="font-semibold cursor-pointer">En stock uniquement</Label>
        <Switch 
          id="in-stock" 
          checked={inStockOnly} 
          onCheckedChange={setInStockOnly} 
        />
      </div>

      {activeFiltersCount > 0 && (
        <Button variant="outline" className="w-full" onClick={resetFilters}>
          Réinitialiser les filtres
        </Button>
      )}
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
          {t("nav.catalog")}
        </h1>
        <p className="text-muted-foreground">Découvrez notre sélection complète de produits frais de la mer.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-8 sticky top-24 h-max">
          <FilterContent />
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Top Bar: Search, Mobile Filters, Sort */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-8">
            <form onSubmit={handleSearchSubmit} className="flex w-full sm:max-w-xs relative">
              <Input
                type="search"
                placeholder="Rechercher un produit..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
              <Button type="submit" variant="ghost" size="icon" className="absolute right-0 top-0 h-full">
                <Search className="h-4 w-4" />
              </Button>
            </form>

            <div className="flex w-full sm:w-auto items-center gap-3">
              {/* Mobile Filters */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden w-full sm:w-auto flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    Filtres
                    {activeFiltersCount > 0 && (
                      <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 text-xs flex items-center justify-center">
                        {activeFiltersCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side={isRtl ? "right" : "left"}>
                  <SheetHeader className="mb-6">
                    <SheetTitle>Filtres</SheetTitle>
                  </SheetHeader>
                  <FilterContent />
                </SheetContent>
              </Sheet>

              {/* Sort */}
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Trier par" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Plus récents</SelectItem>
                  <SelectItem value="price_asc">Prix croissant</SelectItem>
                  <SelectItem value="price_desc">Prix décroissant</SelectItem>
                  <SelectItem value="popular">Plus populaires</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {category !== "all" && (
                <span className="inline-flex items-center gap-1 bg-muted px-3 py-1 rounded-full text-sm">
                  Catégorie: {categories?.find(c => c.slug === category)?.nameFr || category}
                  <button onClick={() => setCategory("all")}><X className="h-3 w-3 hover:text-destructive" /></button>
                </span>
              )}
              {debouncedSearch && (
                <span className="inline-flex items-center gap-1 bg-muted px-3 py-1 rounded-full text-sm">
                  Recherche: "{debouncedSearch}"
                  <button onClick={() => {setSearch(""); setDebouncedSearch("");}}><X className="h-3 w-3 hover:text-destructive" /></button>
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center gap-1 bg-muted px-3 py-1 rounded-full text-sm">
                  En stock uniquement
                  <button onClick={() => setInStockOnly(false)}><X className="h-3 w-3 hover:text-destructive" /></button>
                </span>
              )}
            </div>
          )}

          {/* Product Grid */}
          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 bg-muted/30 rounded-xl border border-border border-dashed">
              <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-serif text-xl font-bold text-primary mb-2">Aucun produit trouvé</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Nous n'avons trouvé aucun produit correspondant à vos critères de recherche.
              </p>
              <Button onClick={resetFilters}>Effacer les filtres</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
