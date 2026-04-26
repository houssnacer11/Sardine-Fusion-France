import {
  db,
  categoriesTable,
  productsTable,
  pool,
} from "@workspace/db";

interface SeedCategory {
  slug: string;
  nameFr: string;
  nameAr: string;
  descriptionFr: string;
  descriptionAr: string;
  imageUrl: string;
  sortOrder: number;
}

interface SeedProduct {
  slug: string;
  nameFr: string;
  nameAr: string;
  shortDescriptionFr: string;
  shortDescriptionAr: string;
  descriptionFr: string;
  descriptionAr: string;
  priceTnd: number;
  compareAtPriceTnd?: number;
  unit: string;
  weightG?: number;
  imageUrl: string;
  categorySlug: string;
  stockQuantity: number;
  isFeatured?: boolean;
  isNew?: boolean;
  isOnSale?: boolean;
  rating?: number;
  reviewCount?: number;
  origin: string;
  tags: string[];
  storageInstructionsFr?: string;
  storageInstructionsAr?: string;
  preparationTipsFr?: string;
  preparationTipsAr?: string;
  ingredientsFr?: string;
  ingredientsAr?: string;
  nutritionalInfo?: {
    energyKcal?: number;
    proteinG?: number;
    fatG?: number;
    carbsG?: number;
    saltG?: number;
  };
  salesCount?: number;
}

const CATEGORIES: SeedCategory[] = [
  {
    slug: "poissons-frais",
    nameFr: "Poissons frais",
    nameAr: "أسماك طازجة",
    descriptionFr:
      "Pêchés au large des côtes tunisiennes, livrés sur glace.",
    descriptionAr: "صيد طازج من سواحل تونس، يصلكم على الثلج.",
    imageUrl: "/categories/poissons-frais.jpg",
    sortOrder: 1,
  },
  {
    slug: "fruits-de-mer",
    nameFr: "Fruits de mer",
    nameAr: "ثمار البحر",
    descriptionFr:
      "Crevettes, poulpes, calmars et coquillages de la Méditerranée.",
    descriptionAr: "روبيان، أخطبوط، كاليمار وأصداف من المتوسط.",
    imageUrl: "/categories/fruits-de-mer.jpg",
    sortOrder: 2,
  },
  {
    slug: "surgeles",
    nameFr: "Surgelés",
    nameAr: "مجمدات",
    descriptionFr:
      "La fraîcheur de la mer, conservée à -18°C.",
    descriptionAr: "نضارة البحر، محفوظة في -18 درجة.",
    imageUrl: "/categories/surgeles.jpg",
    sortOrder: 3,
  },
  {
    slug: "conserves",
    nameFr: "Conserves",
    nameAr: "معلبات",
    descriptionFr:
      "Thon, sardines et anchois préparés à l'huile d'olive tunisienne.",
    descriptionAr: "تن، سردينة وأنشوة محفوظة في زيت الزيتون التونسي.",
    imageUrl: "/categories/conserves.jpg",
    sortOrder: 4,
  },
  {
    slug: "preparations",
    nameFr: "Préparations cuisinées",
    nameAr: "أطباق محضرة",
    descriptionFr:
      "Briks, couscous, tajines et plats traditionnels prêts à servir.",
    descriptionAr: "بريك، كسكسي، طاجين وأطباق تقليدية جاهزة للتقديم.",
    imageUrl: "/categories/preparations.jpg",
    sortOrder: 5,
  },
  {
    slug: "poissons-fumes",
    nameFr: "Poissons fumés",
    nameAr: "أسماك مدخنة",
    descriptionFr:
      "Saumon, maquereau et thon fumés artisanalement.",
    descriptionAr: "سلمون، ماكريل وتن مدخن بطريقة تقليدية.",
    imageUrl: "/categories/poissons-fumes.jpg",
    sortOrder: 6,
  },
];

const PRODUCTS: SeedProduct[] = [
  // Poissons frais
  {
    slug: "dorade-royale",
    nameFr: "Dorade royale fraîche",
    nameAr: "دوراد ملكية طازجة",
    shortDescriptionFr: "Pêchée le matin, vidée et écaillée sur demande.",
    shortDescriptionAr: "صيد الصباح، منظفة عند الطلب.",
    descriptionFr:
      "La dorade royale, reine de la Méditerranée, à la chair blanche fine et délicate. Idéale grillée, en croûte de sel ou au four. Pêche locale au large de Mahdia.",
    descriptionAr:
      "الدوراد الملكية، ملكة البحر الأبيض المتوسط، بلحمها الأبيض الدقيق. مثالية للشواء أو في قشرة الملح أو في الفرن. صيد محلي قبالة المهدية.",
    priceTnd: 38.5,
    compareAtPriceTnd: 42,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/dorade-royale.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 25,
    isFeatured: true,
    isNew: false,
    isOnSale: true,
    rating: 4.8,
    reviewCount: 124,
    origin: "Mahdia",
    tags: ["frais", "noble", "grillade"],
    nutritionalInfo: { energyKcal: 119, proteinG: 19.7, fatG: 4.5, carbsG: 0 },
    storageInstructionsFr:
      "À conserver entre 0 et 4°C. À consommer dans les 24h.",
    storageInstructionsAr:
      "يحفظ بين 0 و 4 درجات. يستهلك خلال 24 ساعة.",
    preparationTipsFr:
      "Grillez à four chaud avec citron, ail et thym. Servir avec une salade méchouia.",
    preparationTipsAr:
      "اشوها في الفرن مع الليمون والثوم والزعتر. قدميها مع سلطة مشوية.",
    salesCount: 320,
  },
  {
    slug: "thon-rouge",
    nameFr: "Thon rouge frais",
    nameAr: "تن أحمر طازج",
    shortDescriptionFr: "Cœur de filet, qualité sashimi.",
    shortDescriptionAr: "قلب الفيليه، جودة ساشيمي.",
    descriptionFr:
      "Thon rouge de Méditerranée, pêché au large de Sidi Daoud. Chair rouge profonde, idéale en tartare, mi-cuit ou grillé.",
    descriptionAr:
      "تن أحمر متوسطي، مصطاد قبالة سيدي داود. لحم أحمر غامق، مثالي للتارتار أو المشوي.",
    priceTnd: 65,
    unit: "kg",
    weightG: 500,
    imageUrl: "/products/thon-rouge.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 12,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 87,
    origin: "Sidi Daoud",
    tags: ["frais", "noble", "tartare"],
    nutritionalInfo: { energyKcal: 144, proteinG: 23, fatG: 5, carbsG: 0 },
    salesCount: 210,
  },
  {
    slug: "sardines-fraiches",
    nameFr: "Sardines fraîches",
    nameAr: "سردينة طازجة",
    shortDescriptionFr: "Sardines de Mahdia, ultra fraîches.",
    shortDescriptionAr: "سردينة المهدية، طازجة جداً.",
    descriptionFr:
      "Les célèbres sardines de Mahdia, riches en oméga-3. Parfaites grillées au charbon de bois ou marinées au citron.",
    descriptionAr:
      "سردينة المهدية الشهيرة، غنية بالأوميغا 3. مثالية مشوية على الفحم أو متبلة بالليمون.",
    priceTnd: 9.5,
    compareAtPriceTnd: 12,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/sardines-fraiches.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 80,
    isFeatured: true,
    isOnSale: true,
    rating: 4.7,
    reviewCount: 215,
    origin: "Mahdia",
    tags: ["frais", "économique", "oméga-3"],
    nutritionalInfo: { energyKcal: 208, proteinG: 24.6, fatG: 11.5, carbsG: 0 },
    salesCount: 540,
  },
  {
    slug: "rouget",
    nameFr: "Rouget barbet",
    nameAr: "السلطان إبراهيم",
    shortDescriptionFr: "Le poisson noble, à la chair fine.",
    shortDescriptionAr: "السمك النبيل، بلحمه الناعم.",
    descriptionFr:
      "Rouget barbet de roche, pêché à la palangre. Une chair délicate très appréciée des fins gourmets.",
    descriptionAr:
      "سلطان إبراهيم صخري، مصطاد بخيوط الصيد. لحم رقيق محبوب لدى الذواقة.",
    priceTnd: 42,
    unit: "kg",
    weightG: 800,
    imageUrl: "/products/rouget.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 18,
    rating: 4.7,
    reviewCount: 64,
    origin: "Kelibia",
    tags: ["frais", "noble"],
    salesCount: 140,
  },
  {
    slug: "anchois-frais",
    nameFr: "Anchois frais",
    nameAr: "أنشوة طازجة",
    shortDescriptionFr: "Anchois de la baie de Bizerte.",
    shortDescriptionAr: "أنشوة من خليج بنزرت.",
    descriptionFr:
      "Petits poissons bleus, parfaits frits, marinés ou intégrés à vos salades méditerranéennes.",
    descriptionAr:
      "أسماك زرقاء صغيرة، مثالية مقلية أو متبلة أو في السلطات المتوسطية.",
    priceTnd: 11.5,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/anchois-frais.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 50,
    rating: 4.5,
    reviewCount: 42,
    origin: "Bizerte",
    tags: ["frais", "économique"],
    salesCount: 220,
  },
  {
    slug: "maquereau",
    nameFr: "Maquereau frais",
    nameAr: "ماكريل طازج",
    shortDescriptionFr: "Riche en oméga-3, savoureux et abordable.",
    shortDescriptionAr: "غني بالأوميغا 3، لذيذ وبسعر معقول.",
    descriptionFr:
      "Maquereau commun de Méditerranée, parfait pour la cuisson au four ou en escabèche.",
    descriptionAr:
      "ماكريل متوسطي، مثالي للفرن أو الإسكابيش.",
    priceTnd: 14,
    unit: "kg",
    weightG: 900,
    imageUrl: "/products/maquereau.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 40,
    isNew: true,
    rating: 4.4,
    reviewCount: 31,
    origin: "Bizerte",
    tags: ["frais", "oméga-3"],
    salesCount: 180,
  },
  {
    slug: "loup-bar",
    nameFr: "Loup de mer",
    nameAr: "قاروص",
    shortDescriptionFr: "Le bar méditerranéen, poisson d'exception.",
    shortDescriptionAr: "القاروص المتوسطي، سمك استثنائي.",
    descriptionFr:
      "Loup de mer entier, chair blanche ferme et goûteuse. Pêche locale.",
    descriptionAr:
      "قاروص كامل، لحم أبيض متماسك ولذيذ. صيد محلي.",
    priceTnd: 48,
    unit: "kg",
    weightG: 1200,
    imageUrl: "/products/loup-bar.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 15,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 96,
    origin: "Sfax",
    tags: ["frais", "noble"],
    salesCount: 175,
  },
  {
    slug: "merou",
    nameFr: "Mérou royal",
    nameAr: "منّاني",
    shortDescriptionFr: "Roi de la Méditerranée, chair noble.",
    shortDescriptionAr: "ملك المتوسط، لحم نبيل.",
    descriptionFr:
      "Mérou pêché à la ligne, chair fondante et savoureuse. Idéal à la vapeur ou au four.",
    descriptionAr:
      "منّاني مصطاد بالخيط، لحم ذائب ولذيذ. مثالي على البخار أو في الفرن.",
    priceTnd: 75,
    unit: "kg",
    weightG: 2000,
    imageUrl: "/products/merou.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 8,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 38,
    origin: "Tabarka",
    tags: ["frais", "noble", "premium"],
    salesCount: 92,
  },
  {
    slug: "mulet",
    nameFr: "Mulet entier",
    nameAr: "بوري",
    shortDescriptionFr: "Pêche du jour des lagunes.",
    shortDescriptionAr: "صيد اليوم من البحيرات.",
    descriptionFr:
      "Mulet pêché dans les lagunes de Bizerte. Chair tendre, idéal grillé.",
    descriptionAr:
      "بوري مصطاد في بحيرات بنزرت. لحم طري، مثالي للشواء.",
    priceTnd: 18,
    unit: "kg",
    weightG: 1500,
    imageUrl: "/products/mulet.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 30,
    rating: 4.3,
    reviewCount: 27,
    origin: "Bizerte",
    tags: ["frais"],
    salesCount: 130,
  },
  {
    slug: "pageot",
    nameFr: "Pageot rose",
    nameAr: "مرجان",
    shortDescriptionFr: "Cousin de la dorade, chair fine.",
    shortDescriptionAr: "ابن عم الدوراد، لحم ناعم.",
    descriptionFr:
      "Pageot rose, poisson de roche à la chair délicate, parfait grillé entier.",
    descriptionAr:
      "مرجان وردي، سمك صخري بلحم رقيق، مثالي مشوي كاملاً.",
    priceTnd: 28,
    unit: "kg",
    weightG: 700,
    imageUrl: "/products/pageot.jpg",
    categorySlug: "poissons-frais",
    stockQuantity: 22,
    rating: 4.6,
    reviewCount: 19,
    origin: "Kelibia",
    tags: ["frais"],
    salesCount: 65,
  },

  // Fruits de mer
  {
    slug: "poulpe",
    nameFr: "Poulpe entier",
    nameAr: "أخطبوط",
    shortDescriptionFr: "Tendrisé, prêt à cuisiner.",
    shortDescriptionAr: "مطرى، جاهز للطبخ.",
    descriptionFr:
      "Poulpe de roche pêché au large de Kerkennah. Tendrisé, parfait pour salades, ragoûts ou grillades.",
    descriptionAr:
      "أخطبوط صخري مصطاد قبالة قرقنة. مطرى، مثالي للسلطات والطواجن والمشاوي.",
    priceTnd: 32,
    unit: "kg",
    weightG: 1500,
    imageUrl: "/products/poulpe.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 20,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 73,
    origin: "Kerkennah",
    tags: ["fruits de mer", "tendre"],
    salesCount: 240,
  },
  {
    slug: "calamar",
    nameFr: "Calmar nettoyé",
    nameAr: "كاليمار منظف",
    shortDescriptionFr: "Calmar pêché et nettoyé du jour.",
    shortDescriptionAr: "كاليمار مصطاد ومنظف اليوم.",
    descriptionFr:
      "Calmars frais nettoyés, prêts à cuisiner. Idéal en friture, à la planche ou farcis.",
    descriptionAr:
      "كاليمار طازج منظف، جاهز للطبخ. مثالي مقلي أو مشوي أو محشي.",
    priceTnd: 28,
    unit: "kg",
    weightG: 800,
    imageUrl: "/products/calamar.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 35,
    isFeatured: true,
    rating: 4.6,
    reviewCount: 88,
    origin: "Mahdia",
    tags: ["fruits de mer", "frais"],
    salesCount: 290,
  },
  {
    slug: "crevettes-roses",
    nameFr: "Crevettes roses",
    nameAr: "روبيان وردي",
    shortDescriptionFr: "Crevettes roses fraîches du Golfe.",
    shortDescriptionAr: "روبيان وردي طازج من الخليج.",
    descriptionFr:
      "Crevettes roses du golfe de Gabès, calibre moyen. Parfaites en bouillon, grillées ou en pâtes.",
    descriptionAr:
      "روبيان وردي من خليج قابس، حجم متوسط. مثالي في المرق أو المشوي أو المعكرونة.",
    priceTnd: 45,
    compareAtPriceTnd: 52,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/crevettes-roses.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 25,
    isFeatured: true,
    isOnSale: true,
    rating: 4.8,
    reviewCount: 142,
    origin: "Gabès",
    tags: ["fruits de mer", "frais", "promo"],
    salesCount: 410,
  },
  {
    slug: "crevettes-royales",
    nameFr: "Crevettes royales",
    nameAr: "روبيان ملكي",
    shortDescriptionFr: "Gros calibre, festive et raffinée.",
    shortDescriptionAr: "حجم كبير، احتفالية وراقية.",
    descriptionFr:
      "Crevettes royales gros calibre, idéales pour les grandes occasions.",
    descriptionAr:
      "روبيان ملكي بحجم كبير، مثالي للمناسبات.",
    priceTnd: 78,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/crevettes-royales.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 12,
    isNew: true,
    rating: 4.9,
    reviewCount: 47,
    origin: "Gabès",
    tags: ["fruits de mer", "premium", "nouveau"],
    salesCount: 95,
  },
  {
    slug: "moules",
    nameFr: "Moules de Bizerte",
    nameAr: "بوزرول بنزرت",
    shortDescriptionFr: "Moules d'élevage, fraîches et charnues.",
    shortDescriptionAr: "بوزرول مزرعة، طازج وممتلئ.",
    descriptionFr:
      "Moules d'élevage du lac de Bizerte. Goût iodé authentique, parfaites en marinière.",
    descriptionAr:
      "بوزرول مزرعة من بحيرة بنزرت. مذاق بحري أصيل، مثالي بالمارينير.",
    priceTnd: 16,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/moules.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 40,
    rating: 4.5,
    reviewCount: 56,
    origin: "Bizerte",
    tags: ["fruits de mer"],
    salesCount: 175,
  },
  {
    slug: "palourdes",
    nameFr: "Palourdes",
    nameAr: "بالورد",
    shortDescriptionFr: "Coquillages frais pour pâtes et soupes.",
    shortDescriptionAr: "أصداف طازجة للمعكرونة والشوربة.",
    descriptionFr:
      "Palourdes fraîches, idéales pour les spaghettis vongole ou les soupes méditerranéennes.",
    descriptionAr:
      "بالورد طازج، مثالي لمعكرونة فونغوله أو الحساء المتوسطي.",
    priceTnd: 22,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/palourdes.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 28,
    rating: 4.4,
    reviewCount: 31,
    origin: "Sfax",
    tags: ["fruits de mer"],
    salesCount: 110,
  },
  {
    slug: "seiches",
    nameFr: "Seiches entières",
    nameAr: "حبار كامل",
    shortDescriptionFr: "Seiches fraîches, encre incluse.",
    shortDescriptionAr: "حبار طازج، مع الحبر.",
    descriptionFr:
      "Seiches entières fraîches avec leur encre. Parfait pour le riz noir.",
    descriptionAr:
      "حبار كامل طازج مع حبره. مثالي للأرز الأسود.",
    priceTnd: 25,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/seiches.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 18,
    rating: 4.5,
    reviewCount: 22,
    origin: "Mahdia",
    tags: ["fruits de mer"],
    salesCount: 75,
  },
  {
    slug: "langoustines",
    nameFr: "Langoustines",
    nameAr: "لانغوستين",
    shortDescriptionFr: "Délicates, à griller ou à la plancha.",
    shortDescriptionAr: "رقيقة، للشواء أو البلانشا.",
    descriptionFr:
      "Langoustines fraîches, à la chair fine et sucrée.",
    descriptionAr:
      "لانغوستين طازج، بلحم ناعم وحلو.",
    priceTnd: 95,
    unit: "kg",
    weightG: 1000,
    imageUrl: "/products/langoustines.jpg",
    categorySlug: "fruits-de-mer",
    stockQuantity: 6,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 28,
    origin: "Tabarka",
    tags: ["fruits de mer", "premium"],
    salesCount: 60,
  },

  // Surgelés
  {
    slug: "filets-merlu-surgeles",
    nameFr: "Filets de merlu surgelés",
    nameAr: "فيليه نازلي مجمد",
    shortDescriptionFr: "Filets sans peau ni arêtes, sachet 1kg.",
    shortDescriptionAr: "فيليه بلا جلد ولا شوك، كيس 1 كغ.",
    descriptionFr:
      "Filets de merlu surgelés, prêts à cuisiner. Idéal pour préparations rapides en semaine.",
    descriptionAr:
      "فيليه نازلي مجمد، جاهز للطبخ. مثالي للوجبات السريعة.",
    priceTnd: 24,
    unit: "sachet 1kg",
    weightG: 1000,
    imageUrl: "/products/filets-merlu-surgeles.jpg",
    categorySlug: "surgeles",
    stockQuantity: 60,
    rating: 4.4,
    reviewCount: 88,
    origin: "Atlantique",
    tags: ["surgelé", "pratique"],
    salesCount: 280,
  },
  {
    slug: "crevettes-surgelees",
    nameFr: "Crevettes décortiquées surgelées",
    nameAr: "روبيان منزوع القشرة مجمد",
    shortDescriptionFr: "Décortiquées, sachet 500g.",
    shortDescriptionAr: "منزوعة القشرة، كيس 500 غ.",
    descriptionFr:
      "Crevettes décortiquées surgelées, idéales pour woks, pâtes et pizzas.",
    descriptionAr:
      "روبيان منزوع القشرة مجمد، مثالي للووك والمعكرونة والبيتزا.",
    priceTnd: 28,
    unit: "sachet 500g",
    weightG: 500,
    imageUrl: "/products/crevettes-surgelees.jpg",
    categorySlug: "surgeles",
    stockQuantity: 75,
    isFeatured: true,
    rating: 4.5,
    reviewCount: 132,
    origin: "Importé",
    tags: ["surgelé", "pratique"],
    salesCount: 380,
  },
  {
    slug: "calamars-surgeles",
    nameFr: "Anneaux de calmar surgelés",
    nameAr: "حلقات كاليمار مجمدة",
    shortDescriptionFr: "Anneaux nettoyés, sachet 500g.",
    shortDescriptionAr: "حلقات منظفة، كيس 500 غ.",
    descriptionFr:
      "Anneaux de calmar prêts à frire ou à cuisiner.",
    descriptionAr:
      "حلقات كاليمار جاهزة للقلي أو الطبخ.",
    priceTnd: 18,
    unit: "sachet 500g",
    weightG: 500,
    imageUrl: "/products/calamars-surgeles.jpg",
    categorySlug: "surgeles",
    stockQuantity: 50,
    rating: 4.3,
    reviewCount: 56,
    origin: "Importé",
    tags: ["surgelé"],
    salesCount: 195,
  },
  {
    slug: "mix-fruits-mer-surgele",
    nameFr: "Mélange fruits de mer surgelé",
    nameAr: "خليط ثمار البحر مجمد",
    shortDescriptionFr: "Crevettes, calmars, moules - sachet 600g.",
    shortDescriptionAr: "روبيان، كاليمار، بوزرول - كيس 600 غ.",
    descriptionFr:
      "Le mélange parfait pour vos paëllas, risottos et pâtes aux fruits de mer.",
    descriptionAr:
      "الخليط المثالي للباييلا والريزوتو ومعكرونة ثمار البحر.",
    priceTnd: 22,
    compareAtPriceTnd: 26,
    unit: "sachet 600g",
    weightG: 600,
    imageUrl: "/products/mix-fruits-mer-surgele.jpg",
    categorySlug: "surgeles",
    stockQuantity: 45,
    isOnSale: true,
    rating: 4.6,
    reviewCount: 91,
    origin: "Importé",
    tags: ["surgelé", "promo"],
    salesCount: 230,
  },

  // Conserves
  {
    slug: "thon-conserve",
    nameFr: "Thon à l'huile d'olive",
    nameAr: "تن بزيت الزيتون",
    shortDescriptionFr: "Conserve premium 200g.",
    shortDescriptionAr: "معلب فاخر 200 غ.",
    descriptionFr:
      "Thon rouge en conserve à l'huile d'olive extra vierge tunisienne. Pêche durable.",
    descriptionAr:
      "تن أحمر معلب في زيت زيتون بكر تونسي. صيد مستدام.",
    priceTnd: 7.5,
    unit: "boîte 200g",
    weightG: 200,
    imageUrl: "/products/thon-conserve.jpg",
    categorySlug: "conserves",
    stockQuantity: 200,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 245,
    origin: "Tunisie",
    tags: ["conserve", "huile d'olive"],
    ingredientsFr: "Thon rouge (65%), huile d'olive vierge extra, sel.",
    ingredientsAr: "تن أحمر (65%)، زيت زيتون بكر ممتاز، ملح.",
    nutritionalInfo: { energyKcal: 198, proteinG: 25, fatG: 11, carbsG: 0, saltG: 1.2 },
    salesCount: 720,
  },
  {
    slug: "sardines-conserve",
    nameFr: "Sardines à l'huile d'olive",
    nameAr: "سردينة بزيت الزيتون",
    shortDescriptionFr: "Sardines tunisiennes, boîte 125g.",
    shortDescriptionAr: "سردينة تونسية، علبة 125 غ.",
    descriptionFr:
      "Sardines de Mahdia conservées à l'huile d'olive vierge.",
    descriptionAr:
      "سردينة المهدية محفوظة في زيت الزيتون البكر.",
    priceTnd: 4.2,
    unit: "boîte 125g",
    weightG: 125,
    imageUrl: "/products/sardines-conserve.jpg",
    categorySlug: "conserves",
    stockQuantity: 300,
    rating: 4.5,
    reviewCount: 187,
    origin: "Mahdia",
    tags: ["conserve", "huile d'olive"],
    ingredientsFr: "Sardines (75%), huile d'olive vierge, sel.",
    ingredientsAr: "سردينة (75%)، زيت زيتون بكر، ملح.",
    salesCount: 950,
  },
  {
    slug: "anchois-marines",
    nameFr: "Filets d'anchois marinés",
    nameAr: "فيليه أنشوة متبلة",
    shortDescriptionFr: "Filets marinés au citron, bocal 200g.",
    shortDescriptionAr: "فيليه متبل بالليمون، مرطبان 200 غ.",
    descriptionFr:
      "Filets d'anchois marinés au vinaigre et citron, prêts à servir en apéritif.",
    descriptionAr:
      "فيليه أنشوة متبل بالخل والليمون، جاهز للتقديم كمقبلات.",
    priceTnd: 12,
    unit: "bocal 200g",
    weightG: 200,
    imageUrl: "/products/anchois-marines.jpg",
    categorySlug: "conserves",
    stockQuantity: 80,
    isNew: true,
    rating: 4.6,
    reviewCount: 38,
    origin: "Bizerte",
    tags: ["conserve", "apéritif"],
    salesCount: 120,
  },
  {
    slug: "maquereau-conserve",
    nameFr: "Maquereau à la tomate",
    nameAr: "ماكريل بالطماطم",
    shortDescriptionFr: "Maquereau sauce tomate épicée 200g.",
    shortDescriptionAr: "ماكريل بصلصة الطماطم الحارة 200 غ.",
    descriptionFr:
      "Filets de maquereau en sauce tomate à la harissa, recette tunisienne.",
    descriptionAr:
      "فيليه ماكريل بصلصة الطماطم بالهريسة، وصفة تونسية.",
    priceTnd: 5.8,
    unit: "boîte 200g",
    weightG: 200,
    imageUrl: "/products/maquereau-conserve.jpg",
    categorySlug: "conserves",
    stockQuantity: 150,
    rating: 4.4,
    reviewCount: 92,
    origin: "Tunisie",
    tags: ["conserve", "épicé"],
    salesCount: 410,
  },

  // Préparations cuisinées
  {
    slug: "briks-thon",
    nameFr: "Briks au thon (lot de 6)",
    nameAr: "بريك بالتن (6 وحدات)",
    shortDescriptionFr: "Briks artisanales prêtes à frire.",
    shortDescriptionAr: "بريك تقليدي جاهز للقلي.",
    descriptionFr:
      "Lot de 6 briks au thon, œuf et persil. Préparées à la main, à frire 2 minutes.",
    descriptionAr:
      "6 وحدات بريك بالتن والبيض والمقدونس. محضرة يدوياً، تقلى لمدة دقيقتين.",
    priceTnd: 14,
    unit: "lot de 6",
    weightG: 600,
    imageUrl: "/products/briks-thon.jpg",
    categorySlug: "preparations",
    stockQuantity: 60,
    isFeatured: true,
    isNew: true,
    rating: 4.8,
    reviewCount: 73,
    origin: "Préparé chez nous",
    tags: ["préparation", "traditionnel"],
    salesCount: 240,
  },
  {
    slug: "couscous-poisson",
    nameFr: "Couscous au poisson (2 pers.)",
    nameAr: "كسكسي بالحوت (2 أشخاص)",
    shortDescriptionFr: "Couscous traditionnel à réchauffer.",
    shortDescriptionAr: "كسكسي تقليدي للتسخين.",
    descriptionFr:
      "Couscous au mérou, légumes du soleil et bouillon parfumé. Prêt à réchauffer pour 2 personnes.",
    descriptionAr:
      "كسكسي بالمنّاني والخضر والمرق المعطر. جاهز للتسخين لشخصين.",
    priceTnd: 32,
    unit: "barquette 2 pers.",
    weightG: 1200,
    imageUrl: "/products/couscous-poisson.jpg",
    categorySlug: "preparations",
    stockQuantity: 25,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 56,
    origin: "Préparé chez nous",
    tags: ["préparation", "traditionnel", "premium"],
    salesCount: 180,
  },
  {
    slug: "poisson-grille",
    nameFr: "Dorade grillée prête à servir",
    nameAr: "دوراد مشوية جاهزة",
    shortDescriptionFr: "Dorade grillée, citron et tabil.",
    shortDescriptionAr: "دوراد مشوية بالليمون والتابل.",
    descriptionFr:
      "Dorade grillée au feu de bois, accompagnée de citron, tabil et salade méchouia.",
    descriptionAr:
      "دوراد مشوية على نار الحطب، مع الليمون والتابل وسلطة مشوية.",
    priceTnd: 28,
    unit: "portion individuelle",
    weightG: 450,
    imageUrl: "/products/poisson-grille.jpg",
    categorySlug: "preparations",
    stockQuantity: 30,
    rating: 4.7,
    reviewCount: 41,
    origin: "Préparé chez nous",
    tags: ["préparation", "prêt à servir"],
    salesCount: 145,
  },

  // Poissons fumés
  {
    slug: "saumon-fume",
    nameFr: "Saumon fumé tranché",
    nameAr: "سلمون مدخن مقطع",
    shortDescriptionFr: "Saumon fumé Atlantique 200g.",
    shortDescriptionAr: "سلمون مدخن أطلسي 200 غ.",
    descriptionFr:
      "Saumon fumé d'Atlantique Nord, tranché finement. Fumage doux au bois de hêtre.",
    descriptionAr:
      "سلمون مدخن من شمال الأطلسي، مقطع رقيقاً. تدخين خفيف بخشب الزان.",
    priceTnd: 38,
    unit: "barquette 200g",
    weightG: 200,
    imageUrl: "/products/saumon-fume.jpg",
    categorySlug: "poissons-fumes",
    stockQuantity: 40,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 158,
    origin: "Atlantique",
    tags: ["fumé", "premium"],
    nutritionalInfo: { energyKcal: 184, proteinG: 23, fatG: 10, carbsG: 0, saltG: 3 },
    salesCount: 380,
  },
  {
    slug: "maquereau-fume",
    nameFr: "Filets de maquereau fumés",
    nameAr: "فيليه ماكريل مدخن",
    shortDescriptionFr: "Maquereau fumé au poivre, 250g.",
    shortDescriptionAr: "ماكريل مدخن بالفلفل، 250 غ.",
    descriptionFr:
      "Filets de maquereau fumés à chaud, poivrés. Délicieux en salade.",
    descriptionAr:
      "فيليه ماكريل مدخن ساخن، بالفلفل. لذيذ في السلطة.",
    priceTnd: 16,
    unit: "barquette 250g",
    weightG: 250,
    imageUrl: "/products/maquereau-fume.jpg",
    categorySlug: "poissons-fumes",
    stockQuantity: 50,
    rating: 4.5,
    reviewCount: 67,
    origin: "Tunisie",
    tags: ["fumé"],
    salesCount: 180,
  },
  {
    slug: "thon-fume",
    nameFr: "Thon fumé en lamelles",
    nameAr: "تن مدخن شرائح",
    shortDescriptionFr: "Carpaccio de thon fumé 150g.",
    shortDescriptionAr: "كارباتشيو تن مدخن 150 غ.",
    descriptionFr:
      "Lamelles de thon rouge fumées, façon carpaccio. À déguster avec un filet d'huile d'olive.",
    descriptionAr:
      "شرائح تن أحمر مدخن، مثل الكارباتشيو. تستمتع بها مع خيط من زيت الزيتون.",
    priceTnd: 24,
    unit: "barquette 150g",
    weightG: 150,
    imageUrl: "/products/thon-fume.jpg",
    categorySlug: "poissons-fumes",
    stockQuantity: 30,
    isNew: true,
    rating: 4.8,
    reviewCount: 34,
    origin: "Tunisie",
    tags: ["fumé", "nouveau", "premium"],
    salesCount: 95,
  },
];

async function seed() {
  console.log("Clearing existing data...");
  await db.delete(productsTable);
  await db.delete(categoriesTable);

  console.log(`Inserting ${CATEGORIES.length} categories...`);
  const insertedCategories = await db
    .insert(categoriesTable)
    .values(CATEGORIES)
    .returning();
  const catBySlug = new Map(insertedCategories.map((c) => [c.slug, c]));

  console.log(`Inserting ${PRODUCTS.length} products...`);
  for (const p of PRODUCTS) {
    const cat = catBySlug.get(p.categorySlug);
    if (!cat) {
      console.warn(`Category not found for ${p.slug}: ${p.categorySlug}`);
      continue;
    }
    await db.insert(productsTable).values({
      slug: p.slug,
      nameFr: p.nameFr,
      nameAr: p.nameAr,
      shortDescriptionFr: p.shortDescriptionFr,
      shortDescriptionAr: p.shortDescriptionAr,
      descriptionFr: p.descriptionFr,
      descriptionAr: p.descriptionAr,
      priceTnd: String(p.priceTnd),
      compareAtPriceTnd: p.compareAtPriceTnd ? String(p.compareAtPriceTnd) : null,
      unit: p.unit,
      weightG: p.weightG ?? null,
      imageUrl: p.imageUrl,
      gallery: [p.imageUrl],
      categoryId: cat.id,
      stockQuantity: p.stockQuantity,
      isFeatured: p.isFeatured ?? false,
      isNew: p.isNew ?? false,
      isOnSale: p.isOnSale ?? false,
      rating: String(p.rating ?? 4.5),
      reviewCount: p.reviewCount ?? 0,
      origin: p.origin,
      tags: p.tags,
      ingredientsFr: p.ingredientsFr ?? null,
      ingredientsAr: p.ingredientsAr ?? null,
      storageInstructionsFr: p.storageInstructionsFr ?? null,
      storageInstructionsAr: p.storageInstructionsAr ?? null,
      preparationTipsFr: p.preparationTipsFr ?? null,
      preparationTipsAr: p.preparationTipsAr ?? null,
      nutritionalInfo: p.nutritionalInfo ?? null,
      salesCount: p.salesCount ?? 0,
    });
  }

  console.log("Seed complete.");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
