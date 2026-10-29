export interface Product {
  id: string;
  name: string;
  category: 'men' | 'women' | 'unisex' | 'gifts';
  price: number;
  originalPrice?: number;
  discountBadge?: string;
  image: string;
  rating: number;
  reviewsCount?: number;
  volume: string;
  scentFamily: string;
  notes: {
    top: string;
    heart: string;
    base: string;
  };
  description: string;
  longevity: string;
  sillage: string;
  isBestSeller?: boolean;
  isNew?: boolean;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  description: string;
}

export const pakistanCities = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
  'Abbottabad',
  'Other Cities (Pakistan)'
];

export const promoCodes: PromoCode[] = [
  {
    code: 'XYRONE20',
    discountPercent: 20,
    description: 'Flat 20% Launch Discount on all artisanal extraits'
  },
  {
    code: 'EID30',
    discountPercent: 30,
    description: 'Festive Eid Privilege Discount'
  },
  {
    code: 'ROYAL15',
    discountPercent: 15,
    description: 'VIP Connoisseur Club Discount'
  }
];

export const products: Product[] = [
  {
    id: 'xy-01',
    name: 'Velvet Midnight Oud',
    category: 'unisex',
    price: 6850,
    originalPrice: 8550,
    discountBadge: '20% OFF',
    image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&q=80&w=800',
    rating: 4.9,
    reviewsCount: 128,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Deep Amber, Smoky Cambodian Agarwood & Damascena Rose',
    notes: {
      top: 'Spicy Cardamom, Sicilian Bergamot, Saffron Thread',
      heart: 'Taif Damask Rose, Incense, Golden Labdanum',
      base: 'Aged Cambodian Oud, Madagascar Vanilla, Rich Amber Resin'
    },
    description: 'A sovereign nocturnal composition combining rare agarwood chips with velvety rose petals. Engineered with a concentrated 35% oil extrait that lingers up to 16 hours in warm climates.',
    longevity: '14 - 18 Hours',
    sillage: 'Colossal & Enveloping',
    isBestSeller: true,
    isNew: false
  },
  {
    id: 'xy-02',
    name: 'Royal Amber Extrait',
    category: 'unisex',
    price: 7490,
    originalPrice: 9200,
    discountBadge: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=800',
    rating: 5.0,
    reviewsCount: 184,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Golden Benzoin, Sweet Tonka & Warm Honeyed Wood',
    notes: {
      top: 'Pink Pepper, Bitter Almond, Candied Orange Rind',
      heart: 'Golden Ambergris Accord, Somali Myrrh, Cashmere Silk',
      base: 'Roasted Tonka Bean, Siam Benzoin, White Sandalwood'
    },
    description: 'A radiant golden nectar of warmth and nobility. Royal Amber radiates with an addictive sweetness anchored by sacred myrrh and warm sunlit woods.',
    longevity: '16+ Hours',
    sillage: 'Heavy & Regal',
    isBestSeller: true,
    isNew: false
  },
  {
    id: 'xy-03',
    name: 'Noir Cuir Sauvage',
    category: 'men',
    price: 6200,
    originalPrice: 7750,
    discountBadge: 'New Launch',
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=80&w=800',
    rating: 4.8,
    reviewsCount: 94,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Tuscan Leather, Smoked Cedar & Dark Birch',
    notes: {
      top: 'Wild Thyme, Saffron, Sunlit Raspberry',
      heart: 'Black Tuscan Leather, Olibanum, Jasmine Night-Bloom',
      base: 'Smoky Birch Tar, Suede, Cedarwood, Amber'
    },
    description: 'The epitome of refined masculinity. Intensely magnetic leather cut through with wild raspberries and smoked birch, creating a powerful commanding presence.',
    longevity: '12 - 15 Hours',
    sillage: 'Authoritative',
    isBestSeller: false,
    isNew: true
  },
  {
    id: 'xy-04',
    name: 'Rose Damascena Imperiale',
    category: 'women',
    price: 6500,
    originalPrice: 8125,
    discountBadge: '20% OFF',
    image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&q=80&w=800',
    rating: 4.9,
    reviewsCount: 142,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Velvet Turkish Rose, Lychee & Bourbon Vanilla',
    notes: {
      top: 'Sparkling Lychee, Italian Mandarin, Dewy Peony',
      heart: 'Turkish Damascena Rose Absolute, Grasse Rose, Lily of Valley',
      base: 'Bourbon Vanilla, Cashmeran, White Musks, Soft Cedar'
    },
    description: 'An intoxicating bouquet of thousand-petaled Turkish roses kissed with juicy lychee and creamy vanilla. Utterly feminine, romantic, and breathtakingly luxurious.',
    longevity: '12+ Hours',
    sillage: 'Silken & Magnetic',
    isBestSeller: true,
    isNew: false
  },
  {
    id: 'xy-05',
    name: 'Santal Majestueux',
    category: 'men',
    price: 5950,
    originalPrice: 7450,
    discountBadge: 'Staff Pick',
    image: 'https://images.unsplash.com/photo-1615397349754-cfa2066a298e?auto=format&fit=crop&q=80&w=800',
    rating: 4.7,
    reviewsCount: 76,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Creamy Mysore Sandalwood, Cardamom & Iris Root',
    notes: {
      top: 'Cardamom Pods, Violet Leaf, Papyrus Reed',
      heart: 'Tuscan Iris, Cedar of Lebanon, Dry Leather',
      base: 'Australian & Mysore Sandalwood, Amber, White Cedar'
    },
    description: 'A serene yet commanding woody fragrance celebrated for its buttery sandalwood profile, delicate violet breeze, and timeless understated aristocracy.',
    longevity: '12 - 14 Hours',
    sillage: 'Sophisticated Aura',
    isBestSeller: false,
    isNew: false
  },
  {
    id: 'xy-06',
    name: 'Fleur Blanche & Musc',
    category: 'women',
    price: 6300,
    originalPrice: 7875,
    discountBadge: '20% OFF',
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=800',
    rating: 4.8,
    reviewsCount: 88,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Tuberose, Orange Blossom & Luminous White Amber',
    notes: {
      top: 'Green Neroli, Sun-drenched Bergamot, Pear Nectar',
      heart: 'Indian Tuberose, Sambac Jasmine, Orange Blossom Absolute',
      base: 'Clean White Musk, Blonde Woods, Ambergris'
    },
    description: 'Sensual white blossoms radiating warmth under moonlit Mediterranean terraces. Delicate, celestial, and leaving an unforgettable crystalline sillage.',
    longevity: '10 - 14 Hours',
    sillage: 'Luminous',
    isBestSeller: false,
    isNew: true
  },
  {
    id: 'xy-07',
    name: 'The Imperial Coffret Discovery Set',
    category: 'gifts',
    price: 8900,
    originalPrice: 11500,
    discountBadge: 'Gift Set',
    image: 'https://images.unsplash.com/photo-1512777576244-b846ac3d816f?auto=format&fit=crop&q=80&w=800',
    rating: 5.0,
    reviewsCount: 64,
    volume: '4 x 25ml Flacons (100ml Total)',
    scentFamily: 'Velvet Oud, Royal Amber, Noir Cuir & Rose Damascena',
    notes: {
      top: 'Curated Flight of Bergamot, Lychee, Wild Thyme & Saffron',
      heart: 'Imperial Florals, Cambodian Agarwood, Tuscan Leather & Myrrh',
      base: 'Rare Ambers, Mysore Sandalwood, Bourbon Vanilla & Musks'
    },
    description: 'Presented in a handcrafted rigid black-and-gold coffret with magnetic clasp and custom wax seal certificate. Contains four 25ml deluxe spray bottles of our signature masterpieces.',
    longevity: 'Varies by Flacon',
    sillage: 'Full Spectrum',
    isBestSeller: true,
    isNew: true
  },
  {
    id: 'xy-08',
    name: 'Musk Al-Sultani Extrait',
    category: 'unisex',
    price: 7200,
    originalPrice: 9000,
    discountBadge: '20% OFF',
    image: 'https://images.unsplash.com/photo-1557170334-a9632e77c6e4?auto=format&fit=crop&q=80&w=800',
    rating: 4.9,
    reviewsCount: 110,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Royal White Musk, Tahitian Vanilla & Powdery Iris',
    notes: {
      top: 'White Peach, Bergamot, Cotton Blossom',
      heart: 'Florentine Orris, Sambac Jasmine, White Rose',
      base: 'Imperial White Musk, Sandalwood, Golden Amber, Tonka'
    },
    description: 'A cloud of pure royal luxury. Soft, velvety, clean, and intimately magnetic—reminiscent of imperial silk and precious oils of antique Persian and Mughal courts.',
    longevity: '15+ Hours',
    sillage: 'Velvet Halo',
    isBestSeller: false,
    isNew: false
  }
];
