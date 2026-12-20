export type FloorId = 'GF' | 'L1';

export type ShopCategory =
  | 'Fashion'
  | 'Coffee & Dining'
  | 'Fragrance & Beauty'
  | 'Electronics'
  | 'Services'
  | 'Sports & Footwear'
  | 'Home & Gifts'
  | 'Kids & Family';

export interface ShopRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Shop {
  id: string;
  name: string;
  unitCode: string;
  floor: FloorId;
  wing: string;
  category: ShopCategory;
  hours: string;
  description: string;
  keywords: string[];
  /** Node on the floorplan corridor graph where this shop's entrance meets the corridor */
  doorNodeId: string;
  /** Exact visual footprint on the 1000x620 architectural SVG map */
  rect: ShopRect;
  /** Label orientation for tight vertical wing units */
  labelLayout?: 'horizontal' | 'compact';
  /** Flag marking curated popular shortcuts in UI */
  popular?: boolean;
}

export interface StartingPoint {
  id: string;
  name: string;
  shortLabel: string;
  floor: FloorId;
  description: string;
  nodeId: string;
  x: number;
  y: number;
}

export interface MapAmenity {
  id: string;
  floor: FloorId | 'BOTH';
  type: 'info' | 'restroom' | 'prayer' | 'escalator' | 'elevator' | 'parking';
  label: string;
  x: number;
  y: number;
}

export interface GraphNode {
  id: string;
  floor: FloorId;
  x: number;
  y: number;
  label?: string;
  isTransfer?: boolean;
  transferLabel?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  /** Distance weight in approximate walking meters */
  meters: number;
  isVertical?: boolean;
  instructionNote?: string;
}

export const FLOOR_LABELS: Record<FloorId, string> = {
  GF: 'Ground Floor',
  L1: 'First Floor',
};

export const FLOOR_SHORT: Record<FloorId, string> = {
  GF: 'GF',
  L1: 'L1',
};

export const SHOP_CATEGORIES: ShopCategory[] = [
  'Fashion',
  'Coffee & Dining',
  'Fragrance & Beauty',
  'Electronics',
  'Sports & Footwear',
  'Home & Gifts',
  'Kids & Family',
  'Services',
];

/**
 * Sample demonstration shop directory for Oman Mall (39 clearly labelled demo units).
 * Locations correspond to the illustrative 1000 x 620 floorplan geometry.
 */
export const SHOPS: Shop[] = [
  // ===================== GROUND FLOOR (GF) =====================
  {
    id: 'al-maha-boutique',
    name: 'Al Maha Boutique',
    unitCode: 'GF-101',
    floor: 'GF',
    wing: 'North Wing',
    category: 'Fashion',
    hours: '10:00 AM – 10:00 PM',
    description: 'Contemporary womenswear, evening dresses, and tailored Gulf silhouettes.',
    keywords: ['clothes', 'dress', 'womens', 'apparel', 'boutique', 'fashion', 'abaya', 'silk', 'gift'],
    doorNodeId: 'gf-nw-door',
    rect: { x: 112, y: 62, w: 140, h: 68 },
    popular: true,
  },
  {
    id: 'muscat-loom',
    name: 'Muscat Loom',
    unitCode: 'GF-102',
    floor: 'GF',
    wing: 'North Wing',
    category: 'Fashion',
    hours: '10:00 AM – 10:00 PM',
    description: 'Linen essentials, woven scarves, and heritage-inspired menswear.',
    keywords: ['linen', 'scarf', 'menswear', 'shirt', 'clothes', 'fabric', 'traditional', 'oman', 'textile'],
    doorNodeId: 'gf-n2',
    rect: { x: 260, y: 62, w: 118, h: 68 },
  },
  {
    id: 'nour-skincare',
    name: 'Nour Skincare',
    unitCode: 'GF-103',
    floor: 'GF',
    wing: 'North Wing',
    category: 'Fragrance & Beauty',
    hours: '10:00 AM – 10:00 PM',
    description: 'Botanical skincare, frankincense serums, and daily beauty care.',
    keywords: ['beauty', 'skincare', 'cream', 'serum', 'makeup', 'cosmetics', 'frankincense', 'face', 'lotion'],
    doorNodeId: 'gf-n3',
    rect: { x: 386, y: 62, w: 78, h: 68 },
    labelLayout: 'compact',
  },
  {
    id: 'oud-royale',
    name: 'Oud Royale',
    unitCode: 'GF-104',
    floor: 'GF',
    wing: 'North Wing',
    category: 'Fragrance & Beauty',
    hours: '10:00 AM – 11:00 PM',
    description: 'Fine Arabian oud, bakhoor incense, and bespoke gift bottles.',
    keywords: ['perfume', 'oud', 'fragrance', 'scent', 'bakhoor', 'incense', 'arabic', 'cologne', 'gift', 'musk', 'attar'],
    doorNodeId: 'gf-n4',
    rect: { x: 536, y: 62, w: 110, h: 68 },
    popular: true,
  },
  {
    id: 'azure-parfums',
    name: 'Azure Parfums',
    unitCode: 'GF-105',
    floor: 'GF',
    wing: 'North Wing',
    category: 'Fragrance & Beauty',
    hours: '10:00 AM – 10:00 PM',
    description: 'International eau de parfum collections and travel-size fragrance sets.',
    keywords: ['perfume', 'parfum', 'cologne', 'fragrance', 'spray', 'beauty', 'gift'],
    doorNodeId: 'gf-n5',
    rect: { x: 654, y: 62, w: 110, h: 68 },
  },
  {
    id: 'city-care-pharmacy',
    name: 'City Care Pharmacy',
    unitCode: 'GF-106',
    floor: 'GF',
    wing: 'North-East Corner',
    category: 'Services',
    hours: '9:00 AM – 11:30 PM',
    description: 'Prescriptions, vitamins, first-aid supplies, and everyday wellness essentials.',
    keywords: ['pharmacy', 'medicine', 'drugstore', 'health', 'vitamins', 'chemist', 'first aid', 'prescription', 'medical'],
    doorNodeId: 'gf-ne',
    rect: { x: 772, y: 62, w: 116, h: 68 },
    popular: true,
  },
  {
    id: 'saffron-and-bean',
    name: 'Saffron & Bean',
    unitCode: 'GF-107',
    floor: 'GF',
    wing: 'North Atrium',
    category: 'Coffee & Dining',
    hours: '8:00 AM – 11:00 PM',
    description: 'Specialty pour-over coffee, saffron lattes, and cardamom pastries.',
    keywords: ['coffee', 'cafe', 'latte', 'espresso', 'tea', 'breakfast', 'pastry', 'drink', 'saffron', 'caffeine'],
    doorNodeId: 'gf-n2',
    rect: { x: 214, y: 194, w: 168, h: 80 },
  },
  {
    id: 'harbor-bakery',
    name: 'Harbor Bakery',
    unitCode: 'GF-108',
    floor: 'GF',
    wing: 'North Atrium',
    category: 'Coffee & Dining',
    hours: '8:30 AM – 10:30 PM',
    description: 'Freshly baked croissants, artisan sourdough loaves, and savory tarts.',
    keywords: ['bakery', 'bread', 'croissant', 'cake', 'pastry', 'dessert', 'breakfast', 'snack', 'coffee'],
    doorNodeId: 'gf-n5',
    rect: { x: 618, y: 194, w: 168, h: 80 },
  },
  {
    id: 'qahwa-house',
    name: 'Qahwa House',
    unitCode: 'GF-109',
    floor: 'GF',
    wing: 'South Atrium',
    category: 'Coffee & Dining',
    hours: '8:00 AM – 11:30 PM',
    description: 'Traditional Omani coffee, dates, iced matcha, and relaxed atrium seating.',
    keywords: ['coffee', 'qahwa', 'cafe', 'omani coffee', 'dates', 'tea', 'matcha', 'drink', 'arabica', 'espresso'],
    doorNodeId: 'gf-s2',
    rect: { x: 214, y: 346, w: 168, h: 80 },
    popular: true,
  },
  {
    id: 'pearl-gelato',
    name: 'Pearl Gelato',
    unitCode: 'GF-110',
    floor: 'GF',
    wing: 'South Atrium',
    category: 'Coffee & Dining',
    hours: '10:00 AM – 11:30 PM',
    description: 'Small-batch Italian gelato, rosewater sorbet, and waffle cones.',
    keywords: ['ice cream', 'gelato', 'dessert', 'sweet', 'sorbet', 'waffle', 'treat', 'kids'],
    doorNodeId: 'gf-s5',
    rect: { x: 618, y: 346, w: 168, h: 80 },
  },
  {
    id: 'lumen-apparel',
    name: 'Lumen Apparel',
    unitCode: 'GF-111',
    floor: 'GF',
    wing: 'South Wing',
    category: 'Fashion',
    hours: '10:00 AM – 10:00 PM',
    description: 'Minimalist everyday wear, denim, knitwear, and seasonal basics.',
    keywords: ['fashion', 'clothing', 'jeans', 'denim', 't-shirt', 'jacket', 'mens', 'womens', 'casual', 'wear'],
    doorNodeId: 'gf-sw',
    rect: { x: 112, y: 492, w: 134, h: 66 },
  },
  {
    id: 'gulf-threads',
    name: 'Gulf Threads',
    unitCode: 'GF-112',
    floor: 'GF',
    wing: 'South Wing',
    category: 'Fashion',
    hours: '10:00 AM – 10:00 PM',
    description: 'Smart-casual tailoring, crisp shirts, and weekend separates.',
    keywords: ['clothes', 'suit', 'shirt', 'trousers', 'fashion', 'tailor', 'formal', 'mens'],
    doorNodeId: 'gf-s2',
    rect: { x: 254, y: 492, w: 110, h: 66 },
  },
  {
    id: 'al-noor-optics',
    name: 'Al Noor Optics',
    unitCode: 'GF-113',
    floor: 'GF',
    wing: 'South Wing',
    category: 'Services',
    hours: '10:00 AM – 10:00 PM',
    description: 'Prescription eyewear, designer sunglasses, and express lens fittings.',
    keywords: ['glasses', 'sunglasses', 'eyewear', 'optician', 'optics', 'contact lens', 'eye test', 'vision'],
    doorNodeId: 'gf-s3',
    rect: { x: 372, y: 492, w: 88, h: 66 },
    labelLayout: 'compact',
  },
  {
    id: 'oman-mobile-hub',
    name: 'Oman Mobile Hub',
    unitCode: 'GF-114',
    floor: 'GF',
    wing: 'South Wing',
    category: 'Electronics',
    hours: '9:30 AM – 11:00 PM',
    description: 'SIM cards, smartphones, chargers, cases, and quick screen repairs.',
    keywords: ['phone', 'mobile', 'sim', 'smartphone', 'charger', 'cable', 'screen repair', 'telecom', 'electronics'],
    doorNodeId: 'gf-s4',
    rect: { x: 540, y: 492, w: 126, h: 66 },
    popular: true,
  },
  {
    id: 'techcore-store',
    name: 'TechCore Store',
    unitCode: 'GF-115',
    floor: 'GF',
    wing: 'South Wing',
    category: 'Electronics',
    hours: '10:00 AM – 10:30 PM',
    description: 'Laptops, wireless headphones, tablets, cameras, and smart home gear.',
    keywords: ['laptop', 'computer', 'headphones', 'tablet', 'camera', 'tech', 'gadgets', 'speaker', 'electronics', 'accessories'],
    doorNodeId: 'gf-s5',
    rect: { x: 674, y: 492, w: 114, h: 66 },
  },
  {
    id: 'horizon-bank',
    name: 'Horizon Bank & ATM',
    unitCode: 'GF-116',
    floor: 'GF',
    wing: 'South-East Corner',
    category: 'Services',
    hours: '9:00 AM – 9:00 PM (ATM 24h)',
    description: '24-hour multi-currency ATMs, retail banking counter, and card services.',
    keywords: ['bank', 'atm', 'cash', 'money', 'withdraw', 'finance', 'card', 'service'],
    doorNodeId: 'gf-se',
    rect: { x: 796, y: 492, w: 92, h: 66 },
    labelLayout: 'compact',
  },
  {
    id: 'crescent-exchange',
    name: 'Crescent Exchange',
    unitCode: 'GF-117',
    floor: 'GF',
    wing: 'West Gallery',
    category: 'Services',
    hours: '9:00 AM – 10:00 PM',
    description: 'Foreign currency exchange (OMR, USD, EUR, GBP) and money transfers.',
    keywords: ['currency', 'exchange', 'money', 'forex', 'cash', 'dollar', 'euro', 'rial', 'transfer'],
    doorNodeId: 'gf-w-north',
    rect: { x: 62, y: 158, w: 86, h: 106 },
    labelLayout: 'compact',
  },
  {
    id: 'desert-watches',
    name: 'Desert Watches',
    unitCode: 'GF-118',
    floor: 'GF',
    wing: 'West Gallery',
    category: 'Fashion',
    hours: '10:00 AM – 10:00 PM',
    description: 'Swiss timepieces, smartwatches, straps, and battery replacement.',
    keywords: ['watch', 'watches', 'smartwatch', 'timepiece', 'clock', 'battery', 'gift', 'luxury', 'accessories'],
    doorNodeId: 'gf-w-south',
    rect: { x: 62, y: 356, w: 86, h: 106 },
    labelLayout: 'compact',
  },
  {
    id: 'silk-and-cashmere',
    name: 'Silk & Cashmere',
    unitCode: 'GF-119',
    floor: 'GF',
    wing: 'East Gallery',
    category: 'Fashion',
    hours: '10:00 AM – 10:00 PM',
    description: 'Fine shawls, evening wraps, handbags, and handcrafted leather goods.',
    keywords: ['shawl', 'handbag', 'bag', 'purse', 'leather', 'silk', 'cashmere', 'luxury', 'gift', 'accessories'],
    doorNodeId: 'gf-e-north',
    rect: { x: 852, y: 158, w: 86, h: 106 },
    labelLayout: 'compact',
  },
  {
    id: 'royal-jewelers',
    name: 'Royal Jewelers',
    unitCode: 'GF-120',
    floor: 'GF',
    wing: 'East Gallery',
    category: 'Fashion',
    hours: '10:00 AM – 10:30 PM',
    description: '22k gold jewelry, diamond rings, silver pieces, and bridal sets.',
    keywords: ['jewelry', 'jewellery', 'gold', 'diamond', 'ring', 'necklace', 'bracelet', 'silver', 'wedding', 'gift'],
    doorNodeId: 'gf-e-south',
    rect: { x: 852, y: 356, w: 86, h: 106 },
    labelLayout: 'compact',
  },

  // ===================== FIRST FLOOR (L1) =====================
  {
    id: 'apex-athletics',
    name: 'Apex Athletics',
    unitCode: 'L1-201',
    floor: 'L1',
    wing: 'Gallery North',
    category: 'Sports & Footwear',
    hours: '10:00 AM – 10:00 PM',
    description: 'Performance running gear, activewear, gym bags, and training equipment.',
    keywords: ['sports', 'gym', 'fitness', 'running', 'workout', 'activewear', 'sportswear', 'shoes', 'athletic'],
    doorNodeId: 'l1-nw',
    rect: { x: 112, y: 62, w: 140, h: 68 },
    popular: true,
  },
  {
    id: 'stride-footwear',
    name: 'Stride Footwear',
    unitCode: 'L1-202',
    floor: 'L1',
    wing: 'Gallery North',
    category: 'Sports & Footwear',
    hours: '10:00 AM – 10:00 PM',
    description: 'Sneakers, leather loafers, sandals, and walking comfort shoes for all ages.',
    keywords: ['shoes', 'sneakers', 'footwear', 'boots', 'sandals', 'running shoes', 'loafers', 'trainers'],
    doorNodeId: 'l1-n2',
    rect: { x: 260, y: 62, w: 118, h: 68 },
    popular: true,
  },
  {
    id: 'summit-outdoor',
    name: 'Summit Outdoor',
    unitCode: 'L1-203',
    floor: 'L1',
    wing: 'Gallery North',
    category: 'Sports & Footwear',
    hours: '10:00 AM – 10:00 PM',
    description: 'Camping gear, backpacks, hiking boots, and insulated water bottles.',
    keywords: ['camping', 'hiking', 'outdoor', 'backpack', 'tent', 'bottle', 'travel', 'adventure', 'sports'],
    doorNodeId: 'l1-n3',
    rect: { x: 386, y: 62, w: 78, h: 68 },
    labelLayout: 'compact',
  },
  {
    id: 'dunes-home-living',
    name: 'Dunes Home Living',
    unitCode: 'L1-204',
    floor: 'L1',
    wing: 'Gallery North',
    category: 'Home & Gifts',
    hours: '10:00 AM – 10:00 PM',
    description: 'Minimalist tableware, ceramic vases, cushions, candles, and bedding.',
    keywords: ['home', 'decor', 'furniture', 'candle', 'vase', 'bedding', 'kitchenware', 'towel', 'housewarming', 'gift'],
    doorNodeId: 'l1-n4',
    rect: { x: 536, y: 62, w: 144, h: 68 },
  },
  {
    id: 'artisan-gift-house',
    name: 'Artisan Gift House',
    unitCode: 'L1-205',
    floor: 'L1',
    wing: 'Gallery North',
    category: 'Home & Gifts',
    hours: '10:00 AM – 10:00 PM',
    description: 'Curated gift boxes, greeting cards, desk accessories, and luxury wrapping.',
    keywords: ['gift', 'present', 'birthday', 'card', 'wrapping', 'souvenir', 'box', 'anniversary'],
    doorNodeId: 'l1-n5',
    rect: { x: 688, y: 62, w: 98, h: 68 },
    labelLayout: 'compact',
  },
  {
    id: 'crescent-bookshop',
    name: 'Crescent Bookshop',
    unitCode: 'L1-206',
    floor: 'L1',
    wing: 'East Terrace',
    category: 'Home & Gifts',
    hours: '10:00 AM – 10:00 PM',
    description: 'English and Arabic books, journals, art supplies, and stationery.',
    keywords: ['book', 'books', 'bookstore', 'novel', 'stationery', 'pen', 'notebook', 'magazine', 'arabic books', 'study'],
    doorNodeId: 'l1-ne',
    rect: { x: 794, y: 62, w: 94, h: 68 },
    labelLayout: 'compact',
  },
  {
    id: 'little-explorers-toys',
    name: 'Little Explorers Toys',
    unitCode: 'L1-207',
    floor: 'L1',
    wing: 'Kids Court',
    category: 'Kids & Family',
    hours: '10:00 AM – 10:00 PM',
    description: 'Building blocks, educational games, plush toys, and outdoor playsets.',
    keywords: ['toys', 'kids', 'children', 'blocks', 'games', 'baby', 'birthday', 'gift', 'puzzle', 'plush'],
    doorNodeId: 'l1-n2',
    rect: { x: 214, y: 194, w: 168, h: 80 },
    popular: true,
  },
  {
    id: 'wonderland-arcade',
    name: 'Wonderland Arcade',
    unitCode: 'L1-208',
    floor: 'L1',
    wing: 'East Terrace',
    category: 'Kids & Family',
    hours: '10:00 AM – 11:30 PM',
    description: 'Family gaming zone with prize counters, racing simulators, and soft play.',
    keywords: ['arcade', 'games', 'fun', 'kids', 'family', 'entertainment', 'play', 'vr', 'activities'],
    doorNodeId: 'l1-n5',
    rect: { x: 618, y: 194, w: 168, h: 80 },
  },
  {
    id: 'salalah-grill',
    name: 'Salalah Grill',
    unitCode: 'L1-209',
    floor: 'L1',
    wing: 'West Food Court',
    category: 'Coffee & Dining',
    hours: '11:00 AM – 11:30 PM',
    description: 'Charcoal-grilled meats, saffron rice platters, and fresh mezze.',
    keywords: ['food', 'dinner', 'lunch', 'grill', 'shawarma', 'rice', 'omani food', 'restaurant', 'eat', 'meal', 'halal'],
    doorNodeId: 'l1-s2',
    rect: { x: 214, y: 346, w: 168, h: 80 },
  },
  {
    id: 'olive-and-thyme',
    name: 'Olive & Thyme Kitchen',
    unitCode: 'L1-210',
    floor: 'L1',
    wing: 'East Food Court',
    category: 'Coffee & Dining',
    hours: '11:00 AM – 11:00 PM',
    description: 'Mediterranean salads, wood-fired flatbreads, pasta, and herbal teas.',
    keywords: ['food', 'salad', 'pasta', 'pizza', 'healthy', 'vegetarian', 'lunch', 'dinner', 'restaurant', 'eat'],
    doorNodeId: 'l1-s4',
    rect: { x: 618, y: 346, w: 168, h: 80 },
  },
  {
    id: 'cinema-vista',
    name: 'Cinema Vista',
    unitCode: 'L1-211',
    floor: 'L1',
    wing: 'South Court',
    category: 'Kids & Family',
    hours: '11:00 AM – 1:00 AM',
    description: 'Eight-screen multiplex featuring recliner seating and gourmet popcorn.',
    keywords: ['cinema', 'movie', 'movies', 'film', 'theatre', 'theater', 'popcorn', 'tickets', 'entertainment'],
    doorNodeId: 'l1-sw-mid',
    rect: { x: 112, y: 492, w: 248, h: 66 },
    popular: true,
  },
  {
    id: 'boba-bay-tea',
    name: 'Boba Bay Tea',
    unitCode: 'L1-212',
    floor: 'L1',
    wing: 'South Court',
    category: 'Coffee & Dining',
    hours: '10:30 AM – 11:00 PM',
    description: 'Brown sugar bubble tea, iced fruit teas, and chilled sparkling lemonades.',
    keywords: ['tea', 'boba', 'bubble tea', 'drink', 'cold drink', 'lemonade', 'sweet', 'snack'],
    doorNodeId: 'l1-s3',
    rect: { x: 372, y: 492, w: 106, h: 66 },
    labelLayout: 'compact',
  },
  {
    id: 'roast-and-co',
    name: 'Roast & Co. Lounge',
    unitCode: 'L1-213',
    floor: 'L1',
    wing: 'South Court',
    category: 'Coffee & Dining',
    hours: '9:00 AM – 11:30 PM',
    description: 'Single-origin espresso bar overlooking the bright central atrium.',
    keywords: ['coffee', 'espresso', 'cafe', 'brunch', 'view', 'cappuccino', 'latte', 'dessert', 'tea'],
    doorNodeId: 'l1-s-east-mid',
    rect: { x: 522, y: 492, w: 128, h: 66 },
  },
  {
    id: 'coastal-seafood-bar',
    name: 'Coastal Seafood Bar',
    unitCode: 'L1-214',
    floor: 'L1',
    wing: 'South Court',
    category: 'Coffee & Dining',
    hours: '12:00 PM – 11:00 PM',
    description: 'Freshly caught Gulf hammour, grilled prawns, and lemon herb rice.',
    keywords: ['seafood', 'fish', 'prawns', 'shrimp', 'dinner', 'lunch', 'restaurant', 'food', 'eat'],
    doorNodeId: 'l1-s4',
    rect: { x: 658, y: 492, w: 128, h: 66 },
  },
  {
    id: 'kids-craft-studio',
    name: 'Kids Craft Studio',
    unitCode: 'L1-215',
    floor: 'L1',
    wing: 'South-East Corner',
    category: 'Kids & Family',
    hours: '10:00 AM – 9:30 PM',
    description: 'Drop-in painting, pottery kits, and creative workshops for young visitors.',
    keywords: ['kids', 'craft', 'art', 'painting', 'pottery', 'children', 'workshop', 'family'],
    doorNodeId: 'l1-se',
    rect: { x: 794, y: 492, w: 94, h: 66 },
    labelLayout: 'compact',
  },
  {
    id: 'noodle-harbor',
    name: 'Noodle Harbor',
    unitCode: 'L1-216',
    floor: 'L1',
    wing: 'West Food Court',
    category: 'Coffee & Dining',
    hours: '11:00 AM – 11:00 PM',
    description: 'Hand-pulled ramen, stir-fried rice noodles, and crisp dumplings.',
    keywords: ['noodles', 'ramen', 'asian', 'dumplings', 'food', 'lunch', 'dinner', 'spicy', 'soup'],
    doorNodeId: 'l1-w-north',
    rect: { x: 62, y: 158, w: 86, h: 106 },
    labelLayout: 'compact',
  },
  {
    id: 'squeeze-juice-bar',
    name: 'Squeeze Juice Bar',
    unitCode: 'L1-217',
    floor: 'L1',
    wing: 'West Food Court',
    category: 'Coffee & Dining',
    hours: '10:00 AM – 11:00 PM',
    description: 'Cold-pressed juices, mango smoothies, and refreshing acai bowls.',
    keywords: ['juice', 'smoothie', 'healthy', 'mango', 'acai', 'drink', 'fresh', 'fruit'],
    doorNodeId: 'l1-w-south',
    rect: { x: 62, y: 356, w: 86, h: 106 },
    labelLayout: 'compact',
  },
  {
    id: 'studio-furnishings',
    name: 'Studio Furnishings',
    unitCode: 'L1-218',
    floor: 'L1',
    wing: 'East Terrace',
    category: 'Home & Gifts',
    hours: '10:00 AM – 10:00 PM',
    description: 'Contemporary lamps, accent tables, woven rugs, and interior consultation.',
    keywords: ['furniture', 'lamp', 'lighting', 'rug', 'chair', 'table', 'home', 'interior', 'sofa'],
    doorNodeId: 'l1-e-north',
    rect: { x: 852, y: 158, w: 86, h: 106 },
    labelLayout: 'compact',
  },
  {
    id: 'oman-heritage-crafts',
    name: 'Oman Heritage Crafts',
    unitCode: 'L1-219',
    floor: 'L1',
    wing: 'East Terrace',
    category: 'Home & Gifts',
    hours: '10:00 AM – 10:00 PM',
    description: 'Hand-carved khanjars, Bahla pottery, frankincense burners, and souvenirs.',
    keywords: ['souvenir', 'oman', 'heritage', 'pottery', 'craft', 'gift', 'traditional', 'frankincense', 'khanjar', 'tourist'],
    doorNodeId: 'l1-e-south',
    rect: { x: 852, y: 356, w: 86, h: 106 },
    labelLayout: 'compact',
  },
];

export const STARTING_POINTS: StartingPoint[] = [
  {
    id: 'gate-1',
    name: 'Main Entrance (Gate 1)',
    shortLabel: 'Gate 1',
    floor: 'GF',
    description: 'South Promenade main drop-off',
    nodeId: 'gf-gate-1',
    x: 500,
    y: 556,
  },
  {
    id: 'gate-2',
    name: 'East Entrance (Gate 2)',
    shortLabel: 'Gate 2',
    floor: 'GF',
    description: 'East Gallery taxi & valet gate',
    nodeId: 'gf-gate-2',
    x: 936,
    y: 310,
  },
  {
    id: 'gate-3',
    name: 'West Entrance (Gate 3)',
    shortLabel: 'Gate 3',
    floor: 'GF',
    description: 'West Gallery courtyard entry',
    nodeId: 'gf-gate-3',
    x: 64,
    y: 310,
  },
  {
    id: 'north-parking',
    name: 'North Parking Lobby',
    shortLabel: 'North Park',
    floor: 'GF',
    description: 'Underground parking lift lobby',
    nodeId: 'gf-north-lobby',
    x: 500,
    y: 66,
  },
  {
    id: 'central-atrium',
    name: 'Central Atrium Info Desk',
    shortLabel: 'Info Desk',
    floor: 'GF',
    description: 'Ground floor central skylight',
    nodeId: 'gf-atrium',
    x: 500,
    y: 310,
  },
  {
    id: 'l1-parking',
    name: 'Upper Parking Bridge',
    shortLabel: 'L1 Bridge',
    floor: 'L1',
    description: 'First floor north deck access',
    nodeId: 'l1-north-lobby',
    x: 500,
    y: 66,
  },
];

export const MAP_AMENITIES: MapAmenity[] = [
  { id: 'am-info', floor: 'GF', type: 'info', label: 'Info', x: 500, y: 310 },
  { id: 'am-esc-c', floor: 'BOTH', type: 'escalator', label: 'Escalator', x: 500, y: 230 },
  { id: 'am-elev-e', floor: 'BOTH', type: 'elevator', label: 'Lift E', x: 820, y: 262 },
  { id: 'am-elev-w', floor: 'BOTH', type: 'elevator', label: 'Lift W', x: 180, y: 262 },
  { id: 'am-wc-nw', floor: 'BOTH', type: 'restroom', label: 'WC', x: 180, y: 354 },
  { id: 'am-wc-se', floor: 'BOTH', type: 'restroom', label: 'WC', x: 820, y: 354 },
  { id: 'am-prayer', floor: 'BOTH', type: 'prayer', label: 'Prayer', x: 500, y: 392 },
];

/**
 * Architectural corridor routing graph connecting entrances, corridor junctions,
 * shop entrances, and vertical floor transfers (escalator & elevators).
 */
export const GRAPH_NODES: GraphNode[] = [
  // GF Entrances & Atrium
  { id: 'gf-gate-1', floor: 'GF', x: 500, y: 556, label: 'Main Entrance (Gate 1)' },
  { id: 'gf-gate-2', floor: 'GF', x: 936, y: 310, label: 'East Entrance (Gate 2)' },
  { id: 'gf-gate-3', floor: 'GF', x: 64, y: 310, label: 'West Entrance (Gate 3)' },
  { id: 'gf-north-lobby', floor: 'GF', x: 500, y: 66, label: 'North Parking Lobby' },
  { id: 'gf-atrium', floor: 'GF', x: 500, y: 310, label: 'Central Atrium Info Desk' },

  // GF Vertical Transfers
  { id: 'gf-esc-center', floor: 'GF', x: 500, y: 230, label: 'Central Escalators', isTransfer: true, transferLabel: 'Central Escalators' },
  { id: 'gf-lift-west', floor: 'GF', x: 180, y: 262, label: 'West Elevator', isTransfer: true, transferLabel: 'West Elevator' },
  { id: 'gf-lift-east', floor: 'GF', x: 820, y: 262, label: 'East Elevator', isTransfer: true, transferLabel: 'East Elevator' },

  // GF North Promenade (y = 160)
  { id: 'gf-nw', floor: 'GF', x: 180, y: 160, label: 'North-West Corner' },
  { id: 'gf-nw-door', floor: 'GF', x: 210, y: 160 },
  { id: 'gf-n2', floor: 'GF', x: 320, y: 160 },
  { id: 'gf-n3', floor: 'GF', x: 425, y: 160 },
  { id: 'gf-n-center', floor: 'GF', x: 500, y: 160, label: 'North Promenade Center' },
  { id: 'gf-n4', floor: 'GF', x: 590, y: 160 },
  { id: 'gf-n5', floor: 'GF', x: 710, y: 160 },
  { id: 'gf-ne', floor: 'GF', x: 820, y: 160, label: 'North-East Corner' },

  // GF South Promenade (y = 460)
  { id: 'gf-sw', floor: 'GF', x: 180, y: 460, label: 'South-West Corner' },
  { id: 'gf-s2', floor: 'GF', x: 320, y: 460 },
  { id: 'gf-s3', floor: 'GF', x: 420, y: 460 },
  { id: 'gf-s-center', floor: 'GF', x: 500, y: 460, label: 'South Promenade Center' },
  { id: 'gf-s4', floor: 'GF', x: 595, y: 460 },
  { id: 'gf-s5', floor: 'GF', x: 730, y: 460 },
  { id: 'gf-se', floor: 'GF', x: 820, y: 460, label: 'South-East Corner' },

  // GF West & East Galleries
  { id: 'gf-w-north', floor: 'GF', x: 180, y: 210 },
  { id: 'gf-w-center', floor: 'GF', x: 180, y: 310, label: 'West Gallery Center' },
  { id: 'gf-w-south', floor: 'GF', x: 180, y: 410 },
  { id: 'gf-e-north', floor: 'GF', x: 820, y: 210 },
  { id: 'gf-e-center', floor: 'GF', x: 820, y: 310, label: 'East Gallery Center' },
  { id: 'gf-e-south', floor: 'GF', x: 820, y: 410 },
  { id: 'gf-atrium-south', floor: 'GF', x: 500, y: 392 },

  // L1 Entrance & Atrium Bridge
  { id: 'l1-north-lobby', floor: 'L1', x: 500, y: 66, label: 'Upper Parking Bridge' },
  { id: 'l1-atrium-south', floor: 'L1', x: 500, y: 392 },
  { id: 'l1-esc-center', floor: 'L1', x: 500, y: 230, label: 'Central Escalators', isTransfer: true, transferLabel: 'Central Escalators' },
  { id: 'l1-lift-west', floor: 'L1', x: 180, y: 262, label: 'West Elevator', isTransfer: true, transferLabel: 'West Elevator' },
  { id: 'l1-lift-east', floor: 'L1', x: 820, y: 262, label: 'East Elevator', isTransfer: true, transferLabel: 'East Elevator' },

  // L1 North Promenade
  { id: 'l1-nw', floor: 'L1', x: 180, y: 160, label: 'Gallery North-West' },
  { id: 'l1-n2', floor: 'L1', x: 320, y: 160 },
  { id: 'l1-n3', floor: 'L1', x: 425, y: 160 },
  { id: 'l1-n-center', floor: 'L1', x: 500, y: 160, label: 'Gallery North Center' },
  { id: 'l1-n4', floor: 'L1', x: 605, y: 160 },
  { id: 'l1-n5', floor: 'L1', x: 710, y: 160 },
  { id: 'l1-n5b', floor: 'L1', x: 735, y: 160 },
  { id: 'l1-ne', floor: 'L1', x: 820, y: 160, label: 'East Terrace Corner' },

  // L1 South Court
  { id: 'l1-sw', floor: 'L1', x: 180, y: 460, label: 'Food Court South-West' },
  { id: 'l1-sw-mid', floor: 'L1', x: 240, y: 460 },
  { id: 'l1-s2', floor: 'L1', x: 320, y: 460 },
  { id: 'l1-s3', floor: 'L1', x: 425, y: 460 },
  { id: 'l1-s-center', floor: 'L1', x: 500, y: 460, label: 'South Court Overlook' },
  { id: 'l1-s-east-mid', floor: 'L1', x: 585, y: 460 },
  { id: 'l1-s4', floor: 'L1', x: 720, y: 460 },
  { id: 'l1-se', floor: 'L1', x: 820, y: 460, label: 'South-East Corner' },

  // L1 West & East Galleries
  { id: 'l1-w-north', floor: 'L1', x: 180, y: 210 },
  { id: 'l1-w-center', floor: 'L1', x: 180, y: 310, label: 'West Food Court' },
  { id: 'l1-w-south', floor: 'L1', x: 180, y: 410 },
  { id: 'l1-e-north', floor: 'L1', x: 820, y: 210 },
  { id: 'l1-e-center', floor: 'L1', x: 820, y: 310, label: 'East Terrace Center' },
  { id: 'l1-e-south', floor: 'L1', x: 820, y: 410 },
];

export const GRAPH_EDGES: GraphEdge[] = [
  // GF North
  { from: 'gf-nw', to: 'gf-nw-door', meters: 8 },
  { from: 'gf-nw-door', to: 'gf-n2', meters: 22 },
  { from: 'gf-n2', to: 'gf-n3', meters: 21 },
  { from: 'gf-n3', to: 'gf-n-center', meters: 15 },
  { from: 'gf-n-center', to: 'gf-n4', meters: 18 },
  { from: 'gf-n4', to: 'gf-n5', meters: 24 },
  { from: 'gf-n5', to: 'gf-ne', meters: 22 },
  { from: 'gf-north-lobby', to: 'gf-n-center', meters: 19 },

  // GF South
  { from: 'gf-sw', to: 'gf-s2', meters: 28 },
  { from: 'gf-s2', to: 'gf-s3', meters: 20 },
  { from: 'gf-s3', to: 'gf-s-center', meters: 16 },
  { from: 'gf-s-center', to: 'gf-s4', meters: 19 },
  { from: 'gf-s4', to: 'gf-s5', meters: 27 },
  { from: 'gf-s5', to: 'gf-se', meters: 18 },
  { from: 'gf-gate-1', to: 'gf-s-center', meters: 19 },

  // GF West
  { from: 'gf-nw', to: 'gf-w-north', meters: 10 },
  { from: 'gf-w-north', to: 'gf-lift-west', meters: 11 },
  { from: 'gf-lift-west', to: 'gf-w-center', meters: 10 },
  { from: 'gf-w-center', to: 'gf-w-south', meters: 20 },
  { from: 'gf-w-south', to: 'gf-sw', meters: 10 },
  { from: 'gf-gate-3', to: 'gf-w-center', meters: 23 },

  // GF East
  { from: 'gf-ne', to: 'gf-e-north', meters: 10 },
  { from: 'gf-e-north', to: 'gf-lift-east', meters: 11 },
  { from: 'gf-lift-east', to: 'gf-e-center', meters: 10 },
  { from: 'gf-e-center', to: 'gf-e-south', meters: 20 },
  { from: 'gf-e-south', to: 'gf-se', meters: 10 },
  { from: 'gf-gate-2', to: 'gf-e-center', meters: 23 },

  // GF Central Atrium axis
  { from: 'gf-n-center', to: 'gf-esc-center', meters: 14 },
  { from: 'gf-esc-center', to: 'gf-atrium', meters: 16 },
  { from: 'gf-atrium', to: 'gf-atrium-south', meters: 16 },
  { from: 'gf-atrium-south', to: 'gf-s-center', meters: 14 },
  { from: 'gf-w-center', to: 'gf-atrium', meters: 64 },
  { from: 'gf-atrium', to: 'gf-e-center', meters: 64 },

  // L1 North
  { from: 'l1-nw', to: 'l1-n2', meters: 28 },
  { from: 'l1-n2', to: 'l1-n3', meters: 21 },
  { from: 'l1-n3', to: 'l1-n-center', meters: 15 },
  { from: 'l1-n-center', to: 'l1-n4', meters: 21 },
  { from: 'l1-n4', to: 'l1-n5', meters: 21 },
  { from: 'l1-n5', to: 'l1-n5b', meters: 6 },
  { from: 'l1-n5b', to: 'l1-ne', meters: 17 },
  { from: 'l1-north-lobby', to: 'l1-n-center', meters: 19 },

  // L1 South
  { from: 'l1-sw', to: 'l1-sw-mid', meters: 12 },
  { from: 'l1-sw-mid', to: 'l1-s2', meters: 16 },
  { from: 'l1-s2', to: 'l1-s3', meters: 21 },
  { from: 'l1-s3', to: 'l1-s-center', meters: 15 },
  { from: 'l1-s-center', to: 'l1-s-east-mid', meters: 17 },
  { from: 'l1-s-east-mid', to: 'l1-s4', meters: 27 },
  { from: 'l1-s4', to: 'l1-se', meters: 20 },

  // L1 West
  { from: 'l1-nw', to: 'l1-w-north', meters: 10 },
  { from: 'l1-w-north', to: 'l1-lift-west', meters: 11 },
  { from: 'l1-lift-west', to: 'l1-w-center', meters: 10 },
  { from: 'l1-w-center', to: 'l1-w-south', meters: 20 },
  { from: 'l1-w-south', to: 'l1-sw', meters: 10 },

  // L1 East
  { from: 'l1-ne', to: 'l1-e-north', meters: 10 },
  { from: 'l1-e-north', to: 'l1-lift-east', meters: 11 },
  { from: 'l1-lift-east', to: 'l1-e-center', meters: 10 },
  { from: 'l1-e-center', to: 'l1-e-south', meters: 20 },
  { from: 'l1-e-south', to: 'l1-se', meters: 10 },

  // L1 Central Bridges
  { from: 'l1-n-center', to: 'l1-esc-center', meters: 14 },
  { from: 'l1-s-center', to: 'l1-atrium-south', meters: 14 },
  { from: 'l1-esc-center', to: 'l1-lift-west', meters: 66 },
  { from: 'l1-esc-center', to: 'l1-lift-east', meters: 66 },

  // Vertical floor connectors (GF <-> L1)
  {
    from: 'gf-esc-center',
    to: 'l1-esc-center',
    meters: 18,
    isVertical: true,
    instructionNote: 'Central Escalators',
  },
  {
    from: 'gf-lift-west',
    to: 'l1-lift-west',
    meters: 16,
    isVertical: true,
    instructionNote: 'West Elevator',
  },
  {
    from: 'gf-lift-east',
    to: 'l1-lift-east',
    meters: 16,
    isVertical: true,
    instructionNote: 'East Elevator',
  },
];
