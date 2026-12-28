import { Product } from '../types';

/** Verified HTTP-200 unique luxury furniture, decor, art, lighting, textile, dining, fragrance & gifting photography. */
export const IMG = {
  // Heroes & Interiors
  heroLiving: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=85',
  heroArch: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
  heroResidence: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
  heroDining: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1600&q=85',
  decorA: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
  decorD: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
  livingWarm: 'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=85',
  consoleWall: 'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1200&q=85',
  galleryLiving: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=85',

  // Furniture (8 distinct)
  sofaCurved: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
  sofaAlt: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=85',
  chairBoucle: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=85',
  chairAlt: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1200&q=85',
  coffeeTable: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1200&q=85',
  sideTable: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=1200&q=85',
  bedKing: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85',
  bedHeadboard: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=85',
  consoleTable: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=1200&q=85',
  benchBed: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=85',
  sofaBed2: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=85',
  chairMinimal: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85',

  // Wall Art & Mirrors (8 distinct)
  artGallery: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
  artPainting: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=85',
  artFramed: 'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=1200&q=85',
  artBotanical: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=85',
  artGold: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1200&q=85',
  artAbstract: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1200&q=85',
  artWall2: 'https://images.unsplash.com/photo-1531913764164-f85c52e6e654?auto=format&fit=crop&w=1200&q=85',
  mirrorCorner: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=85',
  mirrorArch: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1200&q=85',
  mirrorRound: 'https://images.unsplash.com/photo-1616046386594-c152babc9e15?auto=format&fit=crop&w=1200&q=85',

  // Home Decor (8 distinct)
  vaseCeramic: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=1200&q=85',
  vasePottery: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85',
  vaseStone: 'https://images.unsplash.com/photo-1654465094975-f0c8ed85589a?auto=format&fit=crop&w=1200&q=85',
  vaseDecor: 'https://images.unsplash.com/photo-1631701601945-414a32dbef47?auto=format&fit=crop&w=1200&q=85',
  vaseExtra: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85',
  bowlMarble: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85',
  trayStyled: 'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=85',
  bookObject: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1200&q=85',
  candleRitual: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=85',
  lanternRoom: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
  lanternGold: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1200&q=85',

  // Lighting (6 distinct)
  lampMush: 'https://images.unsplash.com/photo-1543198126-a8ad8e47fb22?auto=format&fit=crop&w=1200&q=85',
  lampSculpt: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85',
  lampFloor: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1200&q=85',
  lampBrass: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85',
  lampSconce: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=1200&q=85',
  lampPortable: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1200&q=85',

  // Home Textiles (6 distinct)
  linenCushion: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1200&q=85',
  cushionBold: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=1200&q=85',
  throwBlanket: 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=1200&q=85',
  rugWoven: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=1200&q=85',
  linenBed: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=85',
  linenRunner: 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1200&q=85',
  curtainLinen: 'https://images.unsplash.com/photo-1617104551722-3b2d51366400?auto=format&fit=crop&w=1200&q=85',

  // Dining & Tableware (6 distinct)
  plateCeramic: 'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=1200&q=85',
  plateSet: 'https://images.unsplash.com/photo-1595348020949-87cdfbb44174?auto=format&fit=crop&w=1200&q=85',
  platterHand: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=85',
  teaService: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=85',
  teaCup: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=85',
  glassCoupe: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=85',
  glassStem: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=85',
  barDecanter: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=85',
  cutlerySet: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=85',
  servingBoard: 'https://images.unsplash.com/photo-1594226801341-41427b4e5c22?auto=format&fit=crop&w=1200&q=85',

  // Fragrance & Rituals (4 distinct)
  candleAmber: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=1200&q=85',
  candleGlow: 'https://images.unsplash.com/photo-1596433809252-260c2745dfdd?auto=format&fit=crop&w=1200&q=85',
  incenseOil: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=85',
  fragrance: 'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1200&q=85',

  // Gifting (4 distinct)
  giftBox: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=85',
  giftRibbon: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1200&q=85',
  giftHamper: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=85',
  diningB: 'https://images.unsplash.com/photo-1604328698692-f76ea9498e76?auto=format&fit=crop&w=1200&q=85',
};

const defaultCare = {
  light: 'Keep away from prolonged direct sunlight to preserve natural finish and tone.',
  water: 'Dust softly with a clean, dry microfiber cloth. Avoid harsh chemical cleaners.',
  temperature: 'Suitable for climate-controlled indoor spaces.',
  fertilizer: 'Avoid abrasive pads or acidic solutions.',
  tips: 'Indicative demo listing — final specifications and finish details will be confirmed upon supplier onboarding.',
};

const defaultInternal = {
  supplierName: '',
  supplierContact: '',
  wholesaleCost: undefined,
  moq: undefined,
  sampleStatus: 'Pending' as const,
  imagePermission: 'Demo Only' as const,
  qualityStatus: 'Unchecked' as const,
  purchaseStatus: 'Not Started' as const,
  expectedDispatch: '',
};

const p = (
  id: string,
  sku: string,
  name: string,
  category: string,
  subCategory: string,
  collections: string[],
  price: number,
  images: string[],
  material: string,
  shortDescription: string,
  description: string,
  size: string,
  opts: Partial<Product> = {}
): Product => ({
  id,
  sku,
  name,
  slug: name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  shortDescription,
  description,
  price,
  compareAtPrice: opts.compareAtPrice,
  stock: opts.stock ?? 0,
  category,
  subCategory,
  collections,
  material,
  images,
  rating: 0,
  reviewCount: 0,
  plantType: subCategory,
  plantSize: size,
  dimensions: opts.dimensions,
  variants: opts.variants || [{ size, price, compareAtPrice: opts.compareAtPrice }],
  colorOptions: opts.colorOptions,
  showColourOptions: opts.showColourOptions,
  specs: opts.specs,
  madeToOrder: opts.madeToOrder ?? false,
  leadTime: opts.leadTime,
  installationInfo: opts.installationInfo,
  shippingInfo: opts.shippingInfo || 'Insured white-glove / protective packaging. Final dispatch timeline confirmed prior to order fulfilment.',
  warrantyInfo: opts.warrantyInfo || 'Coverage terms to be finalized per supplier warranty agreement.',
  isDemo: opts.isDemo ?? true,
  internal: { ...defaultInternal, ...(opts.internal || {}) },
  lightRequirement: 'Bright Indirect Light',
  wateringFrequency: 'Once a week',
  maintenanceLevel: 'Easy',
  location: opts.location || 'Living Room',
  indoorOutdoor: opts.indoorOutdoor || 'Indoor',
  petFriendly: true,
  featured: opts.featured ?? false,
  bestseller: opts.bestseller ?? false,
  newArrival: opts.newArrival ?? false,
  active: true,
  tags: Array.from(new Set([category, ...collections, ...(opts.tags || [])])),
  careInstructions: opts.careInstructions || defaultCare,
  createdAt: Date.now() - Math.floor(Math.random() * 86400000 * 14),
});

/**
 * INITIAL 50-PRODUCT DECOREA CATALOGUE
 * - Every single product has a unique primary image matching the actual item type.
 * - Marked `isDemo: true`: indicative demo pricing & temporary demo photography pending supplier confirmation.
 */
export const DECOREA_CATALOGUE: Product[] = [
  // ================= C. HOME DECOR — 24 CLUSTERED DECOREA PDF PRODUCTS (40 EXACT IMAGES, +80% PRICING) =================
  p(
    'dc-hd-01', 'DC-HD-001', 'DeCorea Papillon Golden Butterfly Crystal LED Lamp', 'home-decor', 'Table Lamps & Accents',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 549,
    ['/decor/img-39.jpg', '/decor/img-40.jpg'],
    'Gold-Foil Resin Crystal & Brushed Brass Base',
    'Luxury golden butterfly accent LED lamp radiating soft ambient glow from a weighted brass pedestal.',
    'Filled with shimmering floating gold leaf suspended inside a sculpted butterfly silhouette, the DeCorea Papillon Crystal Lamp transforms nightstands, consoles, and vanity shelves into luminous art.',
    'Accent Lamp',
    {
      compareAtPrice: 899, stock: 22, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹298 (+80% retail pricing)' }, { label: 'Material', value: 'Gold-Foil Acrylic & Brass Base' }],
    }
  ),
  p(
    'dc-hd-02', 'DC-HD-002', 'DeCorea Botanical Leaf USB Rechargeable Table Lamp', 'home-decor', 'Table Lamps & Accents',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'new-arrivals'], 419,
    ['/decor/img-37.jpg', '/decor/img-38.jpg'],
    'Etched Acrylic Leaf & Brushed Brass Base',
    'Elegant etched leaf silhouette LED lamp featuring a convenient USB rechargeable cordless base.',
    'Delicate illuminated botanical veining glows along sculpted frosted acrylic anchored by a sleek brushed-gold cylindrical stem.',
    'Cordless Lamp',
    {
      compareAtPrice: 699, stock: 26, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹229 (+80% retail pricing)' }, { label: 'Power', value: 'USB Rechargeable Base' }],
    }
  ),
  p(
    'dc-hd-03', 'DC-HD-003', 'DeCorea Diamond Rose 16-Colour Crystal Touch Lamp', 'home-decor', 'Table Lamps & Accents',
    ['genz-edit', 'bedroom', 'living-room', 'bestsellers'], 479,
    ['/decor/img-34.jpg'],
    'Faceted Clear Crystal Acrylic',
    'Modern faceted diamond crystal touch lamp offering 16 ambient mood shades at a tap.',
    'Refracting crisp geometric rose light across tabletops, the DeCorea Diamond Rose Touch Lamp elevates bedside corners, shelves, and evening entertaining.',
    'Touch Lamp',
    {
      compareAtPrice: 799, stock: 30, bestseller: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹264 (+80% retail pricing)' }, { label: 'Modes', value: '16-Colour Touch Dimming' }],
    }
  ),
  p(
    'dc-hd-04', 'DC-HD-004', 'DeCorea Believe Sculpted Table Decor', 'sculptures', 'Sculptural Objects',
    ['genz-edit', 'maison-collection', 'living-room'], 289,
    ['/decor/img-35.jpg', '/decor/img-36.jpg'],
    'Eco-Friendly Matte Cast Material',
    'Minimalist blush-pink freestanding “Believe” word sculpture for desks, bookshelves, and consoles.',
    'Clean curved typography brings uplifting warmth to study shelves, vanity trays, and modern home office vignettes.',
    'Freestanding Sign',
    {
      compareAtPrice: 499, stock: 28, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹158 (+80% retail pricing)' }, { label: 'Finish', value: 'Soft Blush Matte' }],
    }
  ),
  p(
    'dc-hd-05', 'DC-HD-005', 'DeCorea Voyager Hand-Painted Metal Sailboat Showpiece', 'sculptures', 'Sculptures & Figurines',
    ['heritage-edit', 'living-room'], 339,
    ['/decor/img-33.jpg'],
    'Hand-Painted Wrought Metal',
    'Intricately painted antique metal sailboat figurine bringing artisan folk character to shelves.',
    'Adorned with fine pierced brass-tone sails and rich hand-painted cobalt and crimson florals, the DeCorea Voyager anchors consoles and foyer niches.',
    'Table Showpiece',
    {
      compareAtPrice: 599, stock: 18, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹187 (+80% retail pricing)' }, { label: 'Material', value: 'Hand-Painted Metal' }],
    }
  ),
  p(
    'dc-hd-06', 'DC-HD-006', 'DeCorea Artisan Mosaic Glass & Wood Accent Lamp', 'lanterns', 'Lanterns & Votives',
    ['heritage-edit', 'living-room', 'bestsellers'], 649,
    ['/decor/img-17.jpg'],
    'Handcrafted Mosaic Glass, Wrought Iron & Wood Base',
    'Vibrant handcrafted mosaic glass lantern lamp resting on a carved warm wood base with iron bail.',
    'Combining jewelled floral glasswork with classic wrought-iron metalwork, this piece casts warm kaleidoscopic reflections indoors or on covered verandas.',
    'Mosaic Lamp',
    {
      compareAtPrice: 1099, stock: 16, featured: true, bestseller: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹359 (+80% retail pricing)' }, { label: 'Material', value: 'Mosaic Glass, Iron & Wood' }],
    }
  ),
  p(
    'dc-hd-07', 'DC-HD-007', 'DeCorea Atelier White Architectural Glass Lantern (9 in)', 'lanterns', 'Lanterns & Votives',
    ['maison-collection', 'living-room', 'new-arrivals'], 1149,
    ['/decor/img-22.jpg'],
    'Powder-Coated White Metal & Clear Glass',
    'Crisp 9-inch ivory architectural lantern framed with clear glass panels for pillar or LED candles.',
    'Its calm matte-ivory geometry blends seamlessly into bright coastal, modern classic, and festive entryways.',
    '9 Inch H',
    {
      compareAtPrice: 1899, stock: 15, featured: true, newArrival: true, indoorOutdoor: 'Both', isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹640 (+80% retail pricing)' }, { label: 'Height', value: '9 Inches' }],
    }
  ),
  p(
    'dc-hd-08', 'DC-HD-008', 'DeCorea Heritage Brass-Mesh Lantern Set (Set of 2)', 'lanterns', 'Lanterns & Votives',
    ['heritage-edit', 'maison-collection', 'living-room', 'bestsellers'], 1799,
    ['/decor/img-18.jpg', '/decor/img-20.jpg', '/decor/img-23.jpg'],
    'Antique Brass-Finish Iron Mesh',
    'Matched pair of tall wire-mesh iron candle lanterns crafted for warm atmospheric entryway glow.',
    'Styled beautifully together with pillar candles or displayed empty as architectural silhouettes, the DeCorea Heritage Lantern Duo anchors stairs, balconies, and fireplaces.',
    'Set of 2',
    {
      compareAtPrice: 2999, stock: 14, featured: true, bestseller: true, indoorOutdoor: 'Both', isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Count', value: 'Set of 2 Graduated Lanterns' }],
    }
  ),
  p(
    'dc-hd-09', 'DC-HD-009', 'DeCorea Antique Bronze Architectural Hanging Lantern', 'lanterns', 'Lanterns & Votives',
    ['heritage-edit', 'living-room'], 1399,
    ['/decor/img-21.jpg'],
    'Antique Finish Metal & Frosted Panels',
    'Vintage pagoda-inspired antique bronze hanging lantern light casting soft warm courtyard shadows.',
    'Designed to suspend over balconies, reading corners, and foyers with timeless heirloom metalwork charm.',
    'Hanging Lantern',
    {
      compareAtPrice: 2299, stock: 12, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹772 (+80% retail pricing)' }, { label: 'Finish', value: 'Antique Bronze Metal' }],
    }
  ),
  p(
    'dc-hd-10', 'DC-HD-010', 'DeCorea Aurelle Conical Gold Tealight Holders (Set of 2)', 'candles', 'Candle Holders',
    ['maison-collection', 'heritage-edit', 'living-room', 'bestsellers'], 2699,
    ['/decor/img-19.jpg'],
    'Brushed Gold Metal & Clear Glass Cups',
    'Sculptural pair of tapered brushed-gold tealight candle holders crowned with clear glass cups.',
    'Clean mid-century geometry meets warm metallic poise — an effortlessly elevated centerpiece pair for mantels, coffee tables, and dinner hosting.',
    'Set of 2',
    {
      compareAtPrice: 4299, stock: 12, featured: true, bestseller: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹1,499 (+80% retail pricing)' }, { label: 'Count', value: 'Pair (2 Holders)' }],
    }
  ),
  p(
    'dc-hd-11', 'DC-HD-011', 'DeCorea Royal Heritage Carved Wooden Serving Tray', 'home-decor', 'Decorative Trays',
    ['heritage-edit', 'maison-collection', 'living-room'], 1699,
    ['/decor/img-05.jpg', '/decor/img-16.jpg'],
    'Seasoned Solid Wood with Illustrated Inlay',
    'Large handcrafted wooden decorative tray featuring royal palace, elephant, and camel motif artwork.',
    'Framed by crisp carved wood edges with integrated carry handles, this statement tray elevates coffee tables, bar carts, and festive entertaining.',
    'Large Rectangular',
    {
      compareAtPrice: 2799, stock: 14, featured: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹947 (+80% retail pricing)' }, { label: 'Design', value: 'Royal Heritage Motif' }],
    }
  ),
  p(
    'dc-hd-12', 'DC-HD-012', 'DeCorea Bamboo Sofa Armrest Serving Tray', 'home-decor', 'Decorative Trays',
    ['maison-collection', 'genz-edit', 'living-room'], 549,
    ['/decor/img-01.jpg', '/decor/img-09.jpg'],
    'Full-Grain Bamboo Wood & Non-Slip Backing',
    'Flexible slatted bamboo armrest caddy tray with carved slots for mugs, remotes, and phones.',
    'Drape effortlessly over any sofa arm to turn quiet movie nights and morning coffees into an organized luxury ritual.',
    'Universal Armrest Fit',
    {
      compareAtPrice: 899, stock: 24, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹299 (+80% retail pricing)' }, { label: 'Material', value: 'Natural Slatted Bamboo Wood' }],
    }
  ),
  p(
    'dc-hd-13', 'DC-HD-013', 'DeCorea Atelier Nested Wooden Serving Trays (Set of 3)', 'home-decor', 'Decorative Trays',
    ['maison-collection', 'living-room'], 1029,
    ['/decor/img-06.jpg', '/decor/img-15.jpg'],
    'Natural Finished Wood',
    'Versatile set of three graduated rectangular wooden trays crafted for serving, styling, and storage.',
    'Clean mitered corners and cutout side handles nest neatly together or anchor separate rooms — from coffee tables to bedside vanities.',
    'Set of 3 Trays',
    {
      compareAtPrice: 1699, stock: 18, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹572 (+80% retail pricing)' }, { label: 'Count', value: '3 Graduated Sizes' }],
    }
  ),
  p(
    'dc-hd-14', 'DC-HD-014', 'DeCorea Heirloom Gold Filigree Boat Decorative Tray', 'home-decor', 'Decorative Trays',
    ['heritage-edit', 'maison-collection', 'living-room', 'bestsellers'], 1079,
    ['/decor/img-07.jpg', '/decor/img-12.jpg'],
    'Pierced Gold-Finish Metal',
    'Ornate floral filigree boat-shaped centerpiece platter perched gracefully on sculpted metal feet.',
    'Ideal for displaying potpourri, festive fruits, candles, or florals across coffee tables, consoles, and banquet spreads.',
    'Boat Platter',
    {
      compareAtPrice: 1799, stock: 16, featured: true, bestseller: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹599 (+80% retail pricing)' }, { label: 'Finish', value: 'Antique Gold Filigree' }],
    }
  ),
  p(
    'dc-hd-15', 'DC-HD-015', 'DeCorea Classic Gold Taper Candle Holders (Set of 2)', 'candles', 'Candle Holders',
    ['maison-collection', 'heritage-edit', 'living-room'], 549,
    ['/decor/img-08.jpg', '/decor/img-14.jpg'],
    'Satin Gold-Finish Metal',
    'Timeless pair of slender turned gold taper candle holders adding vertical elegance to tables.',
    'Weighted bases stabilize standard taper candles cleanly for intimate dinner tables, mantels, and festive styling.',
    'Set of 2',
    {
      compareAtPrice: 899, stock: 26, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹299 (+80% retail pricing)' }, { label: 'Count', value: 'Pair (2 Taper Holders)' }],
    }
  ),
  p(
    'dc-hd-16', 'DC-HD-016', 'DeCorea Spiral Multi-Tier Gold Tealight Stand', 'candles', 'Candle Holders',
    ['maison-collection', 'genz-edit', 'living-room', 'new-arrivals'], 289,
    ['/decor/img-03.jpg', '/decor/img-10.jpg'],
    'Wire-Sculpted Gold Metal',
    'Architectural ascending spiral candelabra holding multiple tealight candles in luminous rhythm.',
    'Creates dramatic cascading candlelight on sideboards, consoles, and celebratory festive tables without bulk.',
    'Multi-Tier Stand',
    {
      compareAtPrice: 499, stock: 24, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹158 (+80% retail pricing)' }, { label: 'Style', value: 'Ascending Spiral Tealight Stand' }],
    }
  ),
  p(
    'dc-hd-17', 'DC-HD-017', 'DeCorea Papillon Butterfly Gold Candle Holders (Set of 3)', 'candles', 'Candle Holders',
    ['genz-edit', 'maison-collection', 'living-room'], 279,
    ['/decor/img-11.jpg'],
    'Gold-Finish Metal',
    'Minimalist graduated trio of slender gold candle holders accented with delicate butterfly silhouettes.',
    'Arranging harmoniously in ascending heights, this set adds refined whimsical charm to bookshelves, mantels, and side tables.',
    'Set of 3',
    {
      compareAtPrice: 499, stock: 28, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹151 (+80% retail pricing)' }, { label: 'Count', value: '3 Graduated Heights' }],
    }
  ),
  p(
    'dc-hd-18', 'DC-HD-018', 'DeCorea Lumière Flameless LED Candles with Pedestal (Set of 3)', 'candles', 'Candle Holders',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom'], 469,
    ['/decor/img-04.jpg', '/decor/img-13.jpg'],
    'Drip-Wax Effect LED & Silver Pedestal Bases',
    'Safe graduated trio of warm flickering flameless LED pillar candles resting on turned pedestal stands.',
    'Enjoy comforting ambient candlelight worry-free around curtains, children, and pets — ideal for bedrooms and shelves.',
    'Set of 3',
    {
      compareAtPrice: 799, stock: 24, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹257 (+80% retail pricing)' }, { label: 'Type', value: 'Flameless Warm LED Trio' }],
    }
  ),
  p(
    'dc-hd-19', 'DC-HD-019', 'DeCorea Filigree Brass Pillar Candle Holders (Set of 3)', 'candles', 'Candle Holders',
    ['heritage-edit', 'maison-collection', 'living-room'], 549,
    ['/decor/img-02.jpg'],
    'Carved Filigree Brass-Finish Metal',
    'Ornate graduated trio of antique-brass pillar candle holders featuring delicate pierced lantern cups.',
    'Casting intricate dappled light patterns when lit, the Filigree Trio pairs effortlessly with festive brass and stone decor.',
    'Set of 3',
    {
      compareAtPrice: 899, stock: 16, featured: true, isDemo: false,
      specs: [{ label: 'Finish', value: 'Antique Pierced Brass' }, { label: 'Count', value: '3 Graduated Holders' }],
    }
  ),
  p(
    'dc-hd-20', 'DC-HD-020', 'DeCorea Thinker Reading Figurine Sculpture', 'sculptures', 'Sculptures & Figurines',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers'], 899,
    ['/decor/img-24.jpg', '/decor/img-28.jpg'],
    'Textured Sandstone-Finish Resin',
    'Serene matte-white sculpted reading figure crafted to bring quiet gallery poise to shelves and desks.',
    'Subtle tactile sandstone grain and contemplative silhouette make this piece a timeless staple for modern bookcases and sideboards.',
    'Sculpture',
    {
      compareAtPrice: 1499, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Finish', value: 'Matte Textured Off-White' }, { label: 'Placement', value: 'Bookshelf, Console & Desk' }],
    }
  ),
  p(
    'dc-hd-21', 'DC-HD-021', 'DeCorea Heritage Brass Boatmen Showpiece', 'sculptures', 'Sculptures & Figurines',
    ['heritage-edit', 'living-room'], 999,
    ['/decor/img-27.jpg', '/decor/img-30.jpg'],
    'Hand-Painted Antique Metal',
    'Artisan-crafted brass boatmen figurine featuring an integrated perforated pen or stem vessel.',
    'Celebrating traditional Indian craft storytelling with subtle painted accents, it serves effortlessly as a desk organizer or console centerpiece.',
    'Showpiece',
    {
      compareAtPrice: 1699, stock: 14, featured: true, isDemo: false,
      specs: [{ label: 'Material', value: 'Handcrafted Antique Metal' }, { label: 'Dual Use', value: 'Showpiece & Holder' }],
    }
  ),
  p(
    'dc-hd-22', 'DC-HD-022', 'DeCorea Desert Line Gold Wire Bookends (Pair)', 'home-decor', 'Bookends',
    ['genz-edit', 'maison-collection', 'living-room'], 599,
    ['/decor/img-25.jpg'],
    'Brushed Gold-Finish Steel Wire',
    'Playful minimalist cactus-outline wire bookend pair bringing airy sculpted structure to bookshelves.',
    'Lightweight yet sturdy enough to frame art books, notebooks, and vinyl sleeves with modern architectural charm.',
    'Pair (2 Pieces)',
    {
      compareAtPrice: 999, stock: 22, isDemo: false,
      specs: [{ label: 'Finish', value: 'Brushed Gold Wire' }, { label: 'Count', value: 'Set of 2 Bookends' }],
    }
  ),
  p(
    'dc-hd-23', 'DC-HD-023', 'DeCorea Noir Cat Silhouette Metal Bookends (Pair)', 'home-decor', 'Bookends',
    ['genz-edit', 'living-room', 'bedroom'], 549,
    ['/decor/img-29.jpg', '/decor/img-31.jpg'],
    'Matte Black Powder-Coated Metal',
    'Charming peeking-cat metal silhouette bookends crafted to keep shelf collections neatly anchored.',
    'Crisp laser-cut lines in velvety matte black make a delightful functional gift for book lovers and modern apartments.',
    'Pair (2 Pieces)',
    {
      compareAtPrice: 899, stock: 24, isDemo: false,
      specs: [{ label: 'Finish', value: 'Matte Black Steel' }, { label: 'Count', value: 'Set of 2 Bookends' }],
    }
  ),
  p(
    'dc-hd-24', 'DC-HD-024', 'DeCorea Studio Minimalist White Book Organizer', 'home-decor', 'Bookends',
    ['maison-collection', 'living-room'], 499,
    ['/decor/img-26.jpg', '/decor/img-32.jpg'],
    'Matte White Sturdy Frame',
    'Clean 5-slot architectural white organizer designed for neatly staging books, magazines, and journals.',
    'Keeps home offices, study desks, and bedside tables calm, uncluttered, and effortlessly editorial.',
    '5-Slot Organizer',
    {
      compareAtPrice: 899, stock: 20, isDemo: false,
      specs: [{ label: 'Slots', value: '4 Divided Compartments / 5 Fins' }, { label: 'Finish', value: 'Clean Matte White' }],
    }
  ),

  // ================= D. LIGHTING — 13 DECOREA PDF PRODUCTS (SKIPPING #8, #12, #15) =================
  p(
    'dc-lt-01', 'DC-LT-001', 'DeCorea Aurelle Sculptural Oval Crystal & Brass Table Lamp', 'lighting', 'Table Lamps',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers'], 499,
    ['/lighting/dc-lt-01-1.jpg', '/lighting/dc-lt-01-2.jpg'],
    'Cut Crystal Glass & Brushed Brass Base',
    'Sculptural oval crystal halo table lamp accented with a brushed brass frame and touch base.',
    'Framing open negative space with light-catching faceted crystal, the DeCorea Aurelle Oval Lamp adds refined boutique hotel glow to consoles, bedside tables, and reading nooks — complete with both off and warm-lit studio views.',
    'Standard',
    {
      compareAtPrice: 899, stock: 24, featured: true, bestseller: true, newArrival: true, isDemo: false, location: 'Bedroom',
      specs: [{ label: 'Material', value: 'Faceted Crystal & Brushed Brass' }, { label: 'Light Colour', value: 'Warm White Glow' }, { label: 'Control', value: 'Touch Base Switch' }],
    }
  ),
  p(
    'dc-lt-02', 'DC-LT-002', 'DeCorea Lumina Infinity Mirror Tulip Cube Lamp', 'lighting', 'Table Lamps',
    ['genz-edit', 'bedroom', 'new-arrivals'], 299,
    ['/lighting/dc-lt-02-1.jpg', '/lighting/dc-lt-02-2.jpg'],
    'Mirrored Acrylic Cube & LED Tulips',
    'Dreamy infinity-mirror acrylic cube lamp illuminating delicate warm tulips from within.',
    'Doubling as a sleek mirror by day and an infinite floral nightlight after dusk, the DeCorea Lumina Tulip Cube brings soft contemporary magic to desks, shelves, and gifting hampers.',
    'Cube Lamp',
    {
      compareAtPrice: 599, stock: 30, newArrival: true, isDemo: false, location: 'Bedroom',
      specs: [{ label: 'Material', value: 'Clear Acrylic & Mirror Glass' }, { label: 'Lighting', value: 'Warm LED Tulip Array' }],
    }
  ),
  p(
    'dc-lt-03', 'DC-LT-003', 'DeCorea Jardin Hand-Painted Botanical Cylinder Table Lamp', 'lighting', 'Table Lamps',
    ['heritage-edit', 'maison-collection', 'living-room', 'bestsellers'], 2299,
    ['/lighting/dc-lt-03-1.jpg', '/lighting/dc-lt-03-2.jpg'],
    'Printed Botanical Shade & Textured Ceramic Base',
    'Statement botanical table lamp pairing a bird-and-branch cylinder shade with a textured sage green base.',
    'Rooted in quiet garden artistry, the DeCorea Jardin Botanical Lamp anchors sideboards, lounges, and guest bedrooms with layered organic colour and warm inviting illumination.',
    'Standard Table Lamp',
    {
      compareAtPrice: 3699, stock: 12, featured: true, bestseller: true, isDemo: false, location: 'Living Room',
      specs: [{ label: 'Shade', value: 'Bird & Branch Botanical Cylinder' }, { label: 'Base', value: 'Textured Sage Green' }],
    }
  ),
  p(
    'dc-lt-04', 'DC-LT-004', 'DeCorea Solstice Amber Bottle Lamp on Wood Base', 'lighting', 'Table Lamps',
    ['genz-edit', 'maison-collection', 'bedroom'], 1499,
    ['/lighting/dc-lt-04-1.jpg', '/lighting/dc-lt-04-2.jpg'],
    'Tinted Glass Vessel & Solid Wood Base',
    'Minimalist sunset-orange bottle silhouette lamp mounted on a warm sculpted wood base.',
    'Available across frosted illuminated and glossy finish perspectives, the DeCorea Solstice Bottle Lamp infuses bedside shelves, bar carts, and creative studios with relaxed amber ambience.',
    'Standard',
    {
      compareAtPrice: 2499, stock: 16, featured: true, isDemo: false, location: 'Bedroom',
      specs: [{ label: 'Shade', value: 'Amber Orange Bottle Glass' }, { label: 'Base', value: 'Natural Wood Base' }],
    }
  ),
  p(
    'dc-lt-05', 'DC-LT-005', 'DeCorea Blush Pleated Mushroom Table Lamp', 'lighting', 'Mushroom Lamps',
    ['genz-edit', 'maison-collection', 'bedroom', 'bestsellers', 'new-arrivals'], 1999,
    ['/lighting/dc-lt-05-1.jpg', '/lighting/dc-lt-05-2.jpg'],
    'Origami-Pleated Diffuser Shade & Base',
    'Iconic blush-pink accordion-pleated mushroom table lamp casting velvety diffused light.',
    'Sculpted in crisp vertical pleats from dome to flared pedestal, the DeCorea Blush Pleated Mushroom Lamp serves as a soft architectural statement even when switched off — glowing warmly after sunset.',
    'Mushroom Table Lamp',
    {
      compareAtPrice: 3299, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false, location: 'Bedroom',
      specs: [{ label: 'Finish', value: 'Blush Pink Origami Pleat' }, { label: 'Lighting', value: 'Soft Glare-Free Warm Glow' }],
    }
  ),
  p(
    'dc-lt-06', 'DC-LT-006', 'DeCorea Meridian Ribbed Solar Pathway Stake Lights', 'lighting', 'Outdoor Lighting',
    ['maison-collection', 'living-room'], 1199,
    ['/lighting/dc-lt-06-1.jpg', '/lighting/dc-lt-06-2.jpg'],
    'Ribbed Clear Lens & Weather-Ready Stake',
    'Architectural ribbed solar garden pathway lights designed for effortless terrace and walkway glow.',
    'Charging discreetly in daylight and illuminating automatically at dusk, the DeCorea Meridian Solar Stake Set lines balconies, courtyard borders, and garden entries with crisp warm radial patterning.',
    'Multi-Piece Set',
    {
      compareAtPrice: 1999, stock: 20, indoorOutdoor: 'Outdoor', isDemo: false, location: 'Balcony',
      specs: [{ label: 'Power', value: 'Solar Powered (Auto Dusk Glow)' }, { label: 'Placement', value: 'Pathways, Terraces & Gardens' }],
    }
  ),
  p(
    'dc-lt-07', 'DC-LT-007', 'DeCorea Noir Matte Black Floor Lamp with Linen Shade', 'lighting', 'Floor Lamps',
    ['maison-collection', 'living-room', 'bestsellers'], 1699,
    ['/lighting/dc-lt-07-1.jpg'],
    'Matte Black Metal Stem & Woven Linen Shade',
    'Slender matte-black standing floor lamp crowned with a warm neutral woven linen drum shade.',
    'Weighted on a crisp circular metal base beside armchairs and sofas, the DeCorea Noir Floor Lamp delivers calm, vertical ambient lighting suited to modern apartments and timeless living rooms.',
    'Floor Lamp',
    {
      compareAtPrice: 2799, stock: 14, featured: true, bestseller: true, isDemo: false, location: 'Living Room',
      specs: [{ label: 'Finish', value: 'Matte Black Stem & Base' }, { label: 'Shade', value: 'Warm Natural Linen Drum' }],
    }
  ),
  p(
    'dc-lt-09', 'DC-LT-009', 'DeCorea Atelier Gooseneck LED Desk Lamp with Stand', 'lighting', 'Portable Lamps',
    ['genz-edit', 'bedroom'], 549,
    ['/lighting/dc-lt-09-1.jpg', '/lighting/dc-lt-09-2.jpg'],
    'Flexible Gooseneck Body & Integrated Base Slot',
    'Minimalist rechargeable gooseneck LED desk lamp featuring a practical phone-stand base and USB cable.',
    'Engineered for late-night reading, study desks, and bedside convenience, the DeCorea Atelier Desk Lamp flexes smoothly to direct focused glare-free light exactly where needed.',
    'Desk Lamp',
    {
      compareAtPrice: 899, stock: 28, isDemo: false, location: 'Office Desk',
      specs: [{ label: 'Includes', value: 'USB Cable & Integrated Base Stand Slot' }, { label: 'Arm', value: 'Flexible 360° Gooseneck' }],
    }
  ),
  p(
    'dc-lt-10', 'DC-LT-010', 'DeCorea Prism Faceted Crystal Cordless Table Lamp', 'lighting', 'Portable Lamps',
    ['genz-edit', 'maison-collection', 'bedroom', 'bestsellers'], 149,
    ['/lighting/dc-lt-10-1.jpg', '/lighting/dc-lt-10-2.jpg'],
    'Faceted Clear Acrylic Crystal',
    'Compact cordless diamond-cut crystal lamp projecting radiant lotus-like light patterns on tabletops.',
    'Unassuming and clear by day, dazzling by night — the DeCorea Prism Cordless Lamp moves effortlessly between dressing tables, bookshelves, and candlelit dinner corners.',
    'Cordless Lamp',
    {
      compareAtPrice: 399, stock: 40, bestseller: true, newArrival: true, isDemo: false, location: 'Bedroom',
      specs: [{ label: 'Material', value: 'Faceted Crystal Acrylic' }, { label: 'Effect', value: 'Warm Radial Projection Glow' }],
    }
  ),
  p(
    'dc-lt-11', 'DC-LT-011', 'DeCorea Plissé Pleated Cream Pendant Lamp', 'lighting', 'Pendant Lights',
    ['maison-collection', 'living-room', 'new-arrivals'], 1499,
    ['/lighting/dc-lt-11-1.jpg'],
    'Fluted Cream Shade & Matte Black Cord',
    'Graceful scalloped pleated cream pendant light casting soft downward warmth from a sleek black cord.',
    'Blending Danish simplicity with timeless fluted elegance, the DeCorea Plissé Pendant floats gracefully over breakfast nooks, kitchen islands, reading chairs, and bedside tables.',
    'Single Pendant',
    {
      compareAtPrice: 2499, stock: 15, featured: true, newArrival: true, isDemo: false, location: 'Living Room',
      specs: [{ label: 'Shade', value: 'Pleated Cream Fluted Shade' }, { label: 'Suspension', value: 'Matte Black Cord' }],
    }
  ),
  p(
    'dc-lt-13', 'DC-LT-013', 'DeCorea Mint & Brass Pendant Lights (Pair)', 'lighting', 'Pendant Lights',
    ['genz-edit', 'maison-collection', 'living-room'], 1299,
    ['/lighting/dc-lt-13-1.jpg'],
    'Two-Tone Coated Metal & Natural Wood Accents',
    'Matched pair of conical mint-and-brass pendant lights accented with tactile warm wooden collars.',
    'Curated as a harmonious duo for kitchen counters, bedside symmetry, or café corners, the DeCorea Mint & Brass Pendant Pair unites soft pastel serenity with crisp Nordic wood and metal detailing.',
    'Set of 2 Pendants',
    {
      compareAtPrice: 2199, stock: 14, featured: true, isDemo: false, location: 'Living Room',
      specs: [{ label: 'Pieces Included', value: '2 Matching Pendant Lights' }, { label: 'Finish', value: 'Mint, Brass & Wood Accent' }],
    }
  ),
  p(
    'dc-lt-14', 'DC-LT-014', 'DeCorea Atelier Knotted Rope Edison Pendant Lights (Pair)', 'lighting', 'Pendant Lights',
    ['heritage-edit', 'genz-edit', 'living-room'], 599,
    ['/lighting/dc-lt-14-1.jpg'],
    'Natural Braided Hemp Rope & Vintage Socket',
    'Twin braided knotted-rope pendant lights styled with warm exposed vintage Edison filament ambience.',
    'Introducing raw tactile warmth to brick walls, balconies, bar corners, and loft interiors, the DeCorea Knotted Rope Pendant Pair delivers effortless organic character.',
    'Set of 2 Pendants',
    {
      compareAtPrice: 999, stock: 18, isDemo: false, location: 'Living Room',
      specs: [{ label: 'Pieces Included', value: '2 Braided Rope Pendants' }, { label: 'Style', value: 'Artisanal Knot & Warm Filament Look' }],
    }
  ),
  p(
    'dc-lt-16', 'DC-LT-016', 'DeCorea Matte Black & Wood Pendant Light', 'lighting', 'Pendant Lights',
    ['maison-collection', 'living-room', 'new-arrivals'], 949,
    ['/lighting/dc-lt-16-1.jpg'],
    'Matte Black Conical Metal & Natural Wood Bead',
    'Architectural matte-black conical pendant crowned with a smooth sculpted natural wood bead detail.',
    'Refined and versatile across kitchens, bedrooms, hallways, and dining corners, the DeCorea Matte Black & Wood Pendant pairs stark architectural silhouette with organic wooden warmth.',
    'Pendant Light',
    {
      compareAtPrice: 1599, stock: 16, featured: true, newArrival: true, isDemo: false, location: 'Living Room',
      specs: [{ label: 'Finish', value: 'Matte Black Shade & Natural Wood Bead' }, { label: 'Mounting', value: 'Hardwired Ceiling Pendant' }],
    }
  ),

  // ================= F. DINING & TABLEWARE — 24 DECOA PDF PRODUCTS (EXCLUSIVE DOMAIN) =================
  p(
    'dc-dn-01', 'DC-DN-001', 'DeCorea Solène 9-Piece Ceramic Cup & Glass Bowl Set', 'dining', 'Dinnerware',
    ['dining-room', 'maison-collection', 'bestsellers'], 499,
    ['/dining/dc-dn-01-1.jpg', '/dining/dc-dn-01-2.jpg'],
    'Glazed Ceramic & Ribbed Glass',
    'A striking 9-piece dining combo pairing glossy black-and-gold ceramic cups, fluted glass bowls, and a sculpted leaf serving platter.',
    'Designed for refined evening tea, desserts, and cocktail nibbles, the DeCorea Solène 9-Piece Dining Combo unites deep obsidian ceramic mugs accented with delicate gold trim, four crystal-clear ribbed glass dessert bowls, and a signature sculpted leaf platter with hand-painted gold ridges.',
    '9-Piece Set',
    {
      compareAtPrice: 899, stock: 24, featured: true, bestseller: true, newArrival: true, isDemo: false,
      location: 'Living Room',
      specs: [{ label: 'Pieces Included', value: '9 Pieces (4 Cups, 4 Bowls, 1 Platter)' }, { label: 'Material', value: 'Glazed Ceramic & Ribbed Glass' }, { label: 'Care', value: 'Gentle hand wash recommended' }],
    }
  ),
  p(
    'dc-dn-02', 'DC-DN-002', 'DeCorea Bleu Jardin 36-Piece Floral Dinner Set', 'dining', 'Dinnerware',
    ['dining-room', 'maison-collection', 'bestsellers'], 1449,
    ['/dining/dc-dn-02-1.jpg', '/dining/dc-dn-02-2.jpg'],
    'Durable Food-Grade Polymer',
    'Complete 36-piece family dinner set adorned with delicate blue botanical motifs on crisp white.',
    'Thoughtfully curated for effortless everyday meals and joyful hosting, the DeCorea Bleu Jardin 36-Piece Dinner Set delivers lightweight durability, break-resistant convenience, and timeless blue floral detailing across full plates, quarter plates, bowls, serving spoons, and bowls.',
    '36-Piece Set',
    {
      compareAtPrice: 2499, stock: 20, featured: true, bestseller: true, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '36 Pieces' }, { label: 'Finish', value: 'Crisp White & Blue Floral' }, { label: 'Care', value: 'Easy mild-soap wash' }],
    }
  ),
  p(
    'dc-dn-03', 'DC-DN-003', 'DeCorea Fleur 12-Piece Floral Melamine Dinner Set', 'dining', 'Dinnerware',
    ['dining-room', 'maison-collection'], 450,
    ['/dining/dc-dn-03-1.jpg', '/dining/dc-dn-03-2.jpg'],
    'Fine Food-Grade Melamine',
    'Elegant 12-piece floral dining collection featuring lightweight break-resistant melamine craft.',
    'Bring understated garden charm to weekday lunches and outdoor gatherings with the DeCorea Fleur 12-Piece Melamine Set. Smooth, stain-resistant surfaces and crisp botanical edges offer refined tabletop presentation without the worry of chipping.',
    '12-Piece Set',
    {
      compareAtPrice: 799, stock: 25, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '12 Pieces' }, { label: 'Material', value: 'Food-Grade Melamine' }, { label: 'Care', value: 'Dishwasher safe (top rack) / hand wash' }],
    }
  ),
  p(
    'dc-dn-04', 'DC-DN-004', 'DeCorea Claire 5-Piece Pitcher & Tumbler Serving Set', 'glassware', 'Drinkware & Bar',
    ['dining-room', 'maison-collection'], 599,
    ['/dining/dc-dn-04-1.jpg', '/dining/dc-dn-04-2.jpg'],
    'BPA-Free Food-Grade Polymer',
    'Coordinated 5-piece water pitcher and four tumbler glasses designed for chilled daily serving.',
    'Built for clean, practical hydration on dining tables, verandas, and breakfast bars, the DeCorea Claire 5-Piece Serving Set pairs a generous easy-pour pitcher with four matching tumblers in shatter-resistant, BPA-free clarity.',
    '5-Piece Set',
    {
      compareAtPrice: 999, stock: 22, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '1 Pitcher + 4 Glasses' }, { label: 'Safety', value: 'BPA-Free Food Grade' }, { label: 'Care', value: 'Hand wash with mild soap' }],
    }
  ),
  p(
    'dc-dn-05', 'DC-DN-005', 'DeCorea Pomme 2-Piece Sculptural Serving Bowl Set', 'dining', 'Serveware',
    ['dining-room', 'genz-edit'], 300,
    ['/dining/dc-dn-05-1.jpg', '/dining/dc-dn-05-2.jpg'],
    'Lustre-Finished Serveware',
    'Playful apple-silhouette 2-piece serving set adding subtle sculptural charm to snacks and fruits.',
    'Compact, glossy, and conversation-worthy, the DeCorea Pomme 2-Piece Serving Set elevates dry fruits, salads, chocolates, and festive snacks with an organic apple-inspired silhouette suited to modern coffee tables and dining spreads.',
    '2-Piece Set',
    {
      compareAtPrice: 599, stock: 30, newArrival: true, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '2 Sculptural Bowls' }, { label: 'Ideal For', value: 'Dry fruits, snacks & dips' }],
    }
  ),
  p(
    'dc-dn-06', 'DC-DN-006', 'DeCorea Atelier 7-Piece Stainless Steel Tea & Coffee Set', 'tea-coffee', 'Tea & Coffee Sets',
    ['dining-room', 'heritage-edit', 'maison-collection'], 799,
    ['/dining/dc-dn-06-1.jpg', '/dining/dc-dn-06-2.jpg'],
    'Mirror-Polish Stainless Steel',
    'Classic stainless steel tea and coffee serving set complete with 6 matching cups and a coordinated tray.',
    'Combining enduring Indian hospitality with mirror-bright precision, the DeCorea Atelier 7-Piece Tea & Coffee Set presents six double-duty cups resting effortlessly on a contoured serving tray built to withstand daily ritual use.',
    '7-Piece Set',
    {
      compareAtPrice: 1399, stock: 18, bestseller: true, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '6 Cups + 1 Serving Tray' }, { label: 'Material', value: 'Stainless Steel' }, { label: 'Care', value: 'Hand wash & wipe dry for lustre' }],
    }
  ),
  p(
    'dc-dn-07', 'DC-DN-007', 'DeCorea Carrousel 5-Bowl Rotating Serving Platter', 'dining', 'Serveware',
    ['dining-room', 'maison-collection', 'gifting'], 1499,
    ['/dining/dc-dn-07-1.jpg', '/dining/dc-dn-07-2.jpg'],
    'Refined Serving Platter & 5 Bowls',
    'Statement 5-bowl rotating snack and dry fruit serving tray crafted for effortless guest sharing.',
    'Anchored by a smooth 360-degree rotating base, the DeCorea Carrousel 5-Bowl Platter turns festive nut spreads, accompaniments, and cocktail bites into an organized architectural centerpiece that glides effortlessly across the table.',
    '5-Bowl Rotating Set',
    {
      compareAtPrice: 2499, stock: 16, featured: true, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '5 Serving Bowls + Rotating Base' }, { label: 'Ideal For', value: 'Dry fruits, tapas & festive hosting' }],
    }
  ),
  p(
    'dc-dn-08', 'DC-DN-008', 'DeCorea Étagère Three-Tier Serving Stand', 'dining', 'Serveware',
    ['dining-room', 'maison-collection'], 499,
    ['/dining/dc-dn-08-1.jpg', '/dining/dc-dn-08-2.jpg'],
    'Tiered Food-Grade Serveware',
    'Minimalist three-layer tiered plate stand tailored for afternoon tea pastries, fruits, and desserts.',
    'Creating vertical elegance without crowding the table, the DeCorea Étagère Three-Layer Stand displays macarons, petit fours, fruit bites, and hors d’oeuvres with clean balanced proportions.',
    '3-Tier Stand',
    {
      compareAtPrice: 899, stock: 24, isDemo: false,
      specs: [{ label: 'Structure', value: '3 Stacked Serving Tiers' }, { label: 'Ideal For', value: 'High tea, pastries & desserts' }],
    }
  ),
  p(
    'dc-dn-09', 'DC-DN-009', 'DeCorea Heirloom 3-Tier Decorative Platter Stand', 'dining', 'Serveware',
    ['dining-room', 'heritage-edit', 'maison-collection'], 999,
    ['/dining/dc-dn-09-1.jpg', '/dining/dc-dn-09-2.jpg'],
    'Handcrafted Metal Decorative Frame',
    'Ornate 3-tier decorative platter stand inspired by classic Indian salon entertaining.',
    'A regal focal point for dining buffets, bridal high teas, and festive sweet tables, the DeCorea Heirloom 3-Tier Decorative Stand pairs graceful openwork detailing with generous layered serving trays.',
    '3-Tier Decorative Stand',
    {
      compareAtPrice: 1699, stock: 14, featured: true, isDemo: false,
      specs: [{ label: 'Structure', value: '3-Tier Openwork Frame' }, { label: 'Care', value: 'Wipe gently with soft dry cloth' }],
    }
  ),
  p(
    'dc-dn-10', 'DC-DN-010', 'DeCorea Lumière Metal Tiered Dessert Stand', 'dining', 'Serveware',
    ['dining-room', 'maison-collection'], 899,
    ['/dining/dc-dn-10-1.jpg', '/dining/dc-dn-10-2.jpg'],
    'Finished Metal Frame',
    'Refined metal dessert platter stand adding luminous height to cakes, tartlets, and canapés.',
    'Proportioned for modern grazing tables and intimate dinner finales, the DeCorea Lumière Metal Dessert Stand frames sweet and savoury courses with subtle metallic poise and sturdy tabletop balance.',
    'Dessert Stand',
    {
      compareAtPrice: 1499, stock: 18, isDemo: false,
      specs: [{ label: 'Material', value: 'Coated Metal' }, { label: 'Care', value: 'Wipe clean with damp soft cloth' }],
    }
  ),
  p(
    'dc-dn-11', 'DC-DN-011', 'DeCorea Terracotta & Teak Platter with Dip Bowls', 'dining', 'Serveware',
    ['dining-room', 'heritage-edit', 'maison-collection'], 999,
    ['/dining/dc-dn-11-1.jpg', '/dining/dc-dn-11-2.jpg'],
    'Finished Hardwood & Ceramic Dip Bowls',
    'Designer wooden serving platter paired with nestled ceramic dip bowls for effortless entertaining.',
    'Warm natural wood grain meets tactile tabletop convenience in the DeCorea Designer Platter with Dip Bowls — thoughtfully recessed for chutneys, olive oils, dips, breads, and artisanal cheese pairings.',
    'Platter + Dip Bowls',
    {
      compareAtPrice: 1699, stock: 16, bestseller: true, isDemo: false,
      specs: [{ label: 'Material', value: 'Solid Wood Platter & Dip Bowls' }, { label: 'Care', value: 'Wipe wood dry; hand wash bowls' }],
    }
  ),
  p(
    'dc-dn-12', 'DC-DN-012', 'DeCorea Amour Pair of Heart-Shaped Ceramic Mugs', 'tea-coffee', 'Tea & Coffee Sets',
    ['dining-room', 'genz-edit', 'gifting'], 549,
    ['/dining/dc-dn-12-1.jpg', '/dining/dc-dn-12-2.jpg'],
    'Handcrafted Glazed Ceramic',
    'Charming pack of two handmade heart-shaped ceramic mugs crafted for cosy morning coffee rituals.',
    'Softly sculpted by hand for tactile comfort between the palms, the DeCorea Amour Ceramic Mug Pair makes a romantic everyday staple or thoughtful housewarming and anniversary keepsake.',
    'Pack of 2',
    {
      compareAtPrice: 899, stock: 26, newArrival: true, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '2 Handmade Mugs' }, { label: 'Material', value: 'Glazed Ceramic' }, { label: 'Care', value: 'Gentle hand wash recommended' }],
    }
  ),
  p(
    'dc-dn-13', 'DC-DN-013', 'DeCorea Verdant Gold-Trim Ceramic Coffee Cups (Set of 6)', 'tea-coffee', 'Tea & Coffee Sets',
    ['dining-room', 'maison-collection', 'heritage-edit'], 599,
    ['/dining/dc-dn-13-1.jpg', '/dining/dc-dn-13-2.jpg'],
    'Glazed Ceramic with Gold Rim',
    'Set of six emerald-green 150 ml ceramic coffee cups finished with crisp luminous gold rims.',
    'Rich verdant glaze meets fine metallic rim detailing in the DeCorea Verdant Cup Set. Sized generously at 150 ml for espresso lungos, masala chai, or filter coffee, each piece elevates daily tray service.',
    'Set of 6 (150 ml)',
    {
      compareAtPrice: 999, stock: 22, featured: true, isDemo: false,
      specs: [{ label: 'Capacity', value: '150 ml per cup' }, { label: 'Pieces Included', value: '6 Ceramic Cups' }, { label: 'Care', value: 'Hand wash to protect gold rim' }],
    }
  ),
  p(
    'dc-dn-14', 'DC-DN-014', 'DeCorea Solstice Glass Sipper Tumbler with Lid & Straw', 'glassware', 'Glassware',
    ['dining-room', 'genz-edit'], 349,
    ['/dining/dc-dn-14-1.jpg', '/dining/dc-dn-14-2.jpg'],
    'Clear Thickened Glass',
    'Aesthetic round glass tumbler mug complete with fitted lid and reusable straw for iced coffee & juice.',
    'Crafted for iced lattes, fresh cold-pressed juices, and infused waters, the DeCorea Solstice Sipper brings clean minimalist café styling directly to your desk, nightstand, or breakfast table.',
    'Single Tumbler Set',
    {
      compareAtPrice: 599, stock: 34, newArrival: true, isDemo: false,
      specs: [{ label: 'Includes', value: 'Glass Tumbler, Lid & Straw' }, { label: 'Ideal For', value: 'Iced coffee, juice & smoothies' }],
    }
  ),
  p(
    'dc-dn-15', 'DC-DN-015', 'DeCorea Pantry Set of 4 Ceramic Canisters with Wood Lids', 'dining', 'Table Accessories',
    ['dining-room', 'maison-collection', 'bestsellers'], 2699,
    ['/dining/dc-dn-15-1.jpg', '/dining/dc-dn-15-2.jpg'],
    'Glazed Ceramic & Natural Wood Lids',
    'Coordinated set of four ceramic kitchen canisters designed for tea, coffee, sugar, and salt storage.',
    'Keep counters serene and effortlessly ordered with the DeCorea Pantry Canister Quartet. Heavy glazed ceramic bodies crowned with warm fitted wooden lids blend sculptural minimalism with airtight everyday practicality.',
    'Set of 4 Canisters',
    {
      compareAtPrice: 4299, stock: 12, featured: true, bestseller: true, isDemo: false,
      specs: [{ label: 'Pieces Included', value: '4 Ceramic Jars with Wooden Lids' }, { label: 'Uses', value: 'Tea, Coffee, Sugar & Salt' }],
    }
  ),
  p(
    'dc-dn-16', 'DC-DN-016', 'DeCorea Indigo Petal Handcrafted Ceramic Tea Set', 'tea-coffee', 'Tea & Coffee Sets',
    ['dining-room', 'heritage-edit', 'maison-collection', 'bestsellers', 'gifting'], 1999,
    ['/dining/dc-dn-16-1.jpg', '/dining/dc-dn-16-2.jpg'],
    'Hand-Painted Glazed Ceramic',
    'Artisanal blue floral handcrafted ceramic tea set complete with matching teapot kettle and cups.',
    'Inspired by classic cobalt botanical porcelain, the DeCorea Indigo Petal Tea Set pairs a gracefully spouted teapot kettle with coordinated cups — ideal for unhurried weekend tea rituals and heirloom gifting.',
    'Kettle + Cup Set',
    {
      compareAtPrice: 3299, stock: 14, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Material', value: 'Handcrafted Glazed Ceramic' }, { label: 'Finish', value: 'Cobalt Floral on Ivory' }, { label: 'Care', value: 'Hand wash with mild soap' }],
    }
  ),
  p(
    'dc-dn-17', 'DC-DN-017', 'DeCorea Crown Cut Crystal Whiskey Glasses (Set of 6)', 'glassware', 'Crystal Glassware',
    ['dining-room', 'maison-collection', 'bestsellers'], 1999,
    ['/dining/dc-dn-17-1.jpg', '/dining/dc-dn-17-2.jpg', '/dining/dc-dn-17-3.jpg'],
    'Sculpted Heavy Crystal Glass',
    'Luminous 6-piece sculpted crystal whiskey tumbler set (200 ml each) with light-catching facets.',
    'Weighted confidently in hand with organic rippling facets that catch amber firelight, the DeCorea Crown Cut Crystal Whiskey Set transforms evening pours, neat single malts, and classic cocktails into a tactile occasion.',
    'Set of 6 (200 ml)',
    {
      compareAtPrice: 3299, stock: 16, featured: true, bestseller: true, isDemo: false,
      specs: [{ label: 'Capacity', value: '200 ml each' }, { label: 'Pieces Included', value: '6 Crystal Glasses' }, { label: 'Care', value: 'Hand wash recommended' }],
    }
  ),
  p(
    'dc-dn-18', 'DC-DN-018', 'DeCorea Vortex Rotating Crystal Whiskey Glasses (Set of 6)', 'glassware', 'Crystal Glassware',
    ['dining-room', 'genz-edit', 'maison-collection'], 1199,
    ['/dining/dc-dn-18-1.jpg', '/dining/dc-dn-18-2.jpg', '/dining/dc-dn-18-3.jpg'],
    'Lead-Free Crystal Glass',
    'Set of six 170 ml old-fashioned spinning crystal whiskey glasses designed to swirl spirits gently.',
    'Engineered with a balanced domed base that rotates smoothly without tipping, the DeCorea Vortex Glass Set aerates whiskies and old-fashioneds while adding modern kinetic artistry to your home bar.',
    'Set of 6 (170 ml)',
    {
      compareAtPrice: 1999, stock: 20, newArrival: true, isDemo: false,
      specs: [{ label: 'Capacity', value: '170 ml each' }, { label: 'Pieces Included', value: '6 Spinning Crystal Glasses' }, { label: 'Care', value: 'Hand wash & dry with lint-free cloth' }],
    }
  ),
  p(
    'dc-dn-19', 'DC-DN-019', 'DeCorea Vision Tall Clear Tumbler Set (Set of 6)', 'glassware', 'Glassware',
    ['dining-room', 'maison-collection'], 1599,
    ['/dining/dc-dn-19-1.jpg', '/dining/dc-dn-19-2.jpg', '/dining/dc-dn-19-3.jpg'],
    'Clear Vision Glass',
    'Architectural 6-piece 230 ml tall transparent glass set crafted for crisp contemporary tables.',
    'With straight poised walls and optically clear balance, the DeCorea Vision Large Glass Set pairs seamlessly with ceramic dinnerware for water, mocktails, iced teas, and tall dinner pours.',
    'Set of 6 (230 ml)',
    {
      compareAtPrice: 2599, stock: 18, isDemo: false,
      specs: [{ label: 'Capacity', value: '230 ml each' }, { label: 'Pieces Included', value: '6 Clear Glasses' }, { label: 'Care', value: 'Dishwasher safe (gentle cycle)' }],
    }
  ),
  p(
    'dc-dn-20', 'DC-DN-020', 'DeCorea Atelier 4-Compartment Metal Cutlery Caddy', 'dining', 'Cutlery & Organizers',
    ['dining-room', 'maison-collection'], 999,
    ['/dining/dc-dn-20-1.jpg', '/dining/dc-dn-20-2.jpg'],
    'Powder-Coated Metal',
    'Compact beige 4-compartment cutlery holder with carry handle for effortless indoor-outdoor dining.',
    'Organize forks, knives, spoons, and linen napkins neatly in the DeCorea Atelier Cutlery Caddy. Finished in soft neutral beige with an ergonomic carry handle, it moves cleanly from kitchen counter to dining table.',
    '17 × 12 × 12 cm',
    {
      compareAtPrice: 1699, stock: 22, dimensions: '17 × 12 × 12 cm', isDemo: false,
      specs: [{ label: 'Dimensions', value: '17 × 12 × 12 cm' }, { label: 'Compartments', value: '4 Divided Slots' }, { label: 'Finish', value: 'Warm Beige Matte' }],
    }
  ),
  p(
    'dc-dn-21', 'DC-DN-021', 'DeCorea Noir Expandable Cutlery Drawer Organizer', 'dining', 'Cutlery & Organizers',
    ['dining-room', 'maison-collection'], 999,
    ['/dining/dc-dn-21-1.jpg', '/dining/dc-dn-21-2.jpg'],
    'Matte Black Food-Grade Organizer',
    'Sleek expandable kitchen drawer utensil tray engineered to tailor neatly to drawer widths.',
    'Bring serene order behind closed doors with the DeCorea Noir Expandable Drawer Tray. Adjustable side wings maximize usable space while sculpted matte-black dividers keep flatware and utensils effortlessly sorted.',
    '1 Expandable Set',
    {
      compareAtPrice: 1699, stock: 20, isDemo: false,
      specs: [{ label: 'Finish', value: 'Matte Black' }, { label: 'Fit', value: 'Expandable Adjustable Width' }],
    }
  ),
  p(
    'dc-dn-22', 'DC-DN-022', 'DeCorea Monochrome Fluted Floral Dinner Set', 'dining', 'Dinnerware',
    ['dining-room', 'maison-collection', 'bestsellers', 'new-arrivals'], 1599,
    ['/dining/dc-dn-22-1.jpg', '/dining/dc-dn-22-2.jpg'],
    'Fine Glazed Porcelain / Ceramic',
    'Pure white fluted-rim dinner set delicately illustrated with botanical black ink floral borders.',
    'Quiet Parisian elegance defines the DeCorea Monochrome Fluted Floral Dinner Set. Fine scalloped edges, covered serving tureen, and delicate charcoal botanical illustrations turn every meal into a composed editorial tablescape.',
    'Curated Dinner Set',
    {
      compareAtPrice: 2699, stock: 14, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Style', value: 'White with Black Floral Border' }, { label: 'Detail', value: 'Fluted Scalloped Rims' }, { label: 'Care', value: 'Gentle wash recommended' }],
    }
  ),
  p(
    'dc-dn-23', 'DC-DN-023', 'DeCorea Cobalt Scroll Porcelain Dinner Set', 'dining', 'Dinnerware',
    ['dining-room', 'heritage-edit', 'maison-collection', 'new-arrivals'], 2399,
    ['/dining/dc-dn-23-1.jpg', '/dining/dc-dn-23-2.jpg'],
    'Fine Glazed Porcelain',
    'Heirloom white dinner set painted with graceful cobalt blue floral scroll borders.',
    'Echoing archival blue-and-white tableware treasured across generations, the DeCorea Cobalt Scroll Dinner Set brings calm symmetry, crisp glazed brilliance, and effortless sophistication to Sunday lunches and formal dinners.',
    'Curated Dinner Set',
    {
      compareAtPrice: 3999, stock: 12, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Style', value: 'White with Blue Scroll Floral' }, { label: 'Care', value: 'Hand wash / gentle cycle' }],
    }
  ),
  p(
    'dc-dn-24', 'DC-DN-024', 'DeCorea Botanical Etched Stainless Steel Dinner Set', 'dining', 'Dinnerware',
    ['dining-room', 'heritage-edit', 'maison-collection', 'new-arrivals'], 3699,
    ['/dining/dc-dn-24-1.jpg', '/dining/dc-dn-24-2.jpg'],
    'Heavy-Gauge Stainless Steel',
    'Signature heritage stainless steel dinner set intricately etched with timeless tree-of-life motifs.',
    'Built to endure a lifetime of family feasts while presenting unmistakable Indian craft poise, the DeCorea Botanical Etched Stainless Steel Dinner Set marries heavy-gauge mirror steel with delicate botanical etching across plates and bowls.',
    'Full Dinner Set',
    {
      compareAtPrice: 5999, stock: 10, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Material', value: 'Heavy-Gauge Stainless Steel' }, { label: 'Motif', value: 'Botanical Tree Etching' }, { label: 'Care', value: 'Dishwasher safe / hand dry for shine' }],
    }
  ),

  // ================= B. MIRRORS — 6 DECOREA PDF PRODUCTS (12 EXACT IMAGES) =================
  p(
    'dc-mr-01', 'DC-MR-001', 'DeCorea Aurelle Organic Wavy Brass Wall Mirror', 'mirrors', 'Sculptural Mirrors',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1899,
    ['/mirrors/dc-mr-01-1.jpg', '/mirrors/dc-mr-01-2.jpg', '/mirrors/dc-mr-01-3.jpg'],
    'Brushed Brass-Finish Metal Frame & Clear Mirror Glass',
    'Fluid organic-contour wall mirror encased in a slender brushed brass-finish rim.',
    'Sculpted with an asymmetric undulating silhouette, the DeCorea Aurelle Organic Wavy Brass Wall Mirror softens architectural walls in entryways, vanities, and living rooms. Its brushed warm-gold frame reflects daylight gracefully while adding quiet sculptural movement.',
    'Wall Mirror',
    {
      compareAtPrice: 3499, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Brushed Brass'],
      specs: [{ label: 'Frame Finish', value: 'Brushed Brass Tone' }, { label: 'Mounting', value: 'Wall-Mounted' }, { label: 'Care', value: 'Wipe glass with a dry microfiber cloth' }],
    }
  ),
  p(
    'dc-mr-02', 'DC-MR-002', 'DeCorea Lumière Round Brushed Brass Wall Mirror', 'mirrors', 'Round Mirrors',
    ['maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 2599,
    ['/mirrors/dc-mr-02-1.jpg', '/mirrors/dc-mr-02-2.jpg'],
    'Deep Brushed Brass-Finish Frame & Clear Mirror Glass',
    'Timeless circular wall mirror framed in a deep, satin-brushed brass profile.',
    'Minimalist proportion meets warm metallic depth in the DeCorea Lumière Round Wall Mirror. Its architectural deep-set brass rim catches ambient light along consoles, powder rooms, and dining room walls while offering crisp, distortion-free reflection.',
    'Wall Mirror',
    {
      compareAtPrice: 4599, stock: 16, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Brushed Brass'],
      specs: [{ label: 'Shape', value: 'Round' }, { label: 'Frame Finish', value: 'Satin Brushed Brass' }, { label: 'Mounting', value: 'Wall-Mounted' }],
    }
  ),
  p(
    'dc-mr-03', 'DC-MR-003', 'DeCorea Solstice Sunburst Beaded Brass Mirror', 'mirrors', 'Decorative Mirrors',
    ['heritage-edit', 'maison-collection', 'living-room', 'new-arrivals'], 3199,
    ['/mirrors/dc-mr-03-1.jpg', '/mirrors/dc-mr-03-2.jpg'],
    'Hand-Finished Gold Metal Wireframe & Oval Mirror Glass',
    'Radiant oval accent mirror ringed with delicate interwoven golden rays and beaded tips.',
    'Designed as a luminous focal point above sofas, mantels, or foyer consoles, the DeCorea Solstice Sunburst Mirror pairs an oval reflective center with intricately layered gold wireframe petals tipped with fine metallic beads.',
    'Statement Wall Mirror',
    {
      compareAtPrice: 5799, stock: 12, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Antique Gold'],
      specs: [{ label: 'Shape', value: 'Oval Sunburst' }, { label: 'Finish', value: 'Gold Wireframe with Beaded Tips' }, { label: 'Mounting', value: 'Wall-Mounted' }],
    }
  ),
  p(
    'dc-mr-04', 'DC-MR-004', 'DeCorea Solenne Sculptural Walnut Floor Mirror', 'mirrors', 'Full-Length Floor Mirrors',
    ['maison-collection', 'heritage-edit', 'bedroom', 'living-room', 'bestsellers', 'new-arrivals'], 9999,
    ['/mirrors/dc-mr-04-1.jpg', '/mirrors/dc-mr-04-2.jpg'],
    'Dark Walnut-Finish Wood Frame & Integrated Easel Stand',
    'Full-length organic wavy floor mirror framed in rich dark walnut with a matching hinged wooden stand.',
    'A gallery-worthy dressing mirror crafted for bedrooms, walk-in closets, and sunlit living corners. The DeCorea Solenne Floor Mirror features a flowing sculpted silhouette in deep walnut wood grain, supported from behind by a sturdy hinged wood easel stand with brass hinges.',
    'Floor Mirror',
    {
      compareAtPrice: 17999, stock: 8, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Dark Walnut'],
      specs: [{ label: 'Type', value: 'Full-Length Standing Mirror' }, { label: 'Frame Material', value: 'Walnut-Finish Wood' }, { label: 'Stand', value: 'Integrated Hinged Wooden Easel' }],
    }
  ),
  p(
    'dc-mr-05', 'DC-MR-005', 'DeCorea Élan Rounded-Corner Brass Floor Mirror', 'mirrors', 'Full-Length Floor Mirrors',
    ['maison-collection', 'genz-edit', 'bedroom', 'living-room', 'bestsellers', 'new-arrivals'], 9899,
    ['/mirrors/dc-mr-05-1.jpg', '/mirrors/dc-mr-05-2.jpg'],
    'Brushed Brass-Finish Frame & Black Metal Easel Stand',
    'Tall minimalist floor mirror with soft rounded corners, brushed brass rim, and freestanding rear support.',
    'Clean contemporary tailoring defines the DeCorea Élan Floor Mirror. Its slim brushed-brass profile curves gently at every corner and pairs with a sleek matte-black folding rear stand, giving effortless full-length reflection without wall drilling.',
    'Floor Mirror',
    {
      compareAtPrice: 17499, stock: 10, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Brushed Brass'],
      specs: [{ label: 'Type', value: 'Full-Length Standing Mirror' }, { label: 'Frame Finish', value: 'Brushed Brass with Rounded Corners' }, { label: 'Stand', value: 'Matte-Black Folding Metal Easel' }],
    }
  ),
  p(
    'dc-mr-06', 'DC-MR-006', 'DeCorea Celeste Scalloped Silver Wall Mirror', 'mirrors', 'Decorative Mirrors',
    ['maison-collection', 'genz-edit', 'bedroom', 'living-room', 'new-arrivals'], 2599,
    ['/mirrors/dc-mr-06-1.jpg'],
    'Brushed Silver-Finish Scalloped Frame & Clear Mirror Glass',
    'Graceful oval wall mirror bordered by a softly scalloped satin-silver metal rim.',
    'Refined yet playful, the DeCorea Celeste Scalloped Silver Wall Mirror balances classic oval elegance with delicate wave-edged metalwork. Its cool satin-silver finish complements monochrome dressing areas, minimalist bathrooms, and serene neutral bedrooms.',
    'Wall Mirror',
    {
      compareAtPrice: 4599, stock: 15, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Satin Silver'],
      specs: [{ label: 'Shape', value: 'Oval Scalloped' }, { label: 'Frame Finish', value: 'Brushed Satin Silver' }, { label: 'Mounting', value: 'Wall-Mounted' }],
    }
  ),

  // ================= E. HOME TEXTILES — 18 DECOREA PDF PRODUCTS (39 EXACT IMAGES, +80% PRICING) =================
  p(
    'dc-tx-01', 'DC-TX-001', 'DeCorea Herringbone Blackout Window Curtains (6 ft, Beige)', 'curtains', 'Curtains',
    ['textiles', 'maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 2499,
    ['/textiles/dc-tx-01-1.jpg', '/textiles/dc-tx-01-2.jpg'],
    'Heavyweight Woven Blackout Fabric (Herringbone Leaf Weave)',
    'True blackout 6-foot window curtain pair woven with a subtle beige botanical herringbone sheen.',
    'Tailored for quiet rest and soft architectural drape, the DeCorea Herringbone Blackout Curtains block harsh daylight while introducing warm neutral texture across living rooms and bedrooms. Finished with sturdy matte eyelets for smooth gliding.',
    'Window Curtains (6 ft)',
    {
      compareAtPrice: 4299, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Beige'],
      specs: [{ label: 'PDF Base', value: '₹1,399 (+80% retail pricing)' }, { label: 'Length', value: '6 Feet' }, { label: 'Feature', value: '100% True Blackout' }],
    }
  ),
  p(
    'dc-tx-02', 'DC-TX-002', 'DeCorea Floral Embroidered Sheer Tissue Curtain (Grey)', 'curtains', 'Curtains',
    ['textiles', 'maison-collection', 'living-room', 'bedroom', 'new-arrivals'], 279,
    ['/textiles/dc-tx-02-1.jpg', '/textiles/dc-tx-02-2.jpg'],
    'Embroidered Sheer Tissue Net Fabric',
    'Airy single-panel grey sheer tissue curtain delicately embroidered with scattered white florals.',
    'Let gentle daylight filter softly through rooms while maintaining subtle daytime privacy. The DeCorea Floral Embroidered Sheer Curtain pairs a translucent slate-grey tissue base with crisp ivory botanical embroidery.',
    'Sheer Curtain (1 pc)',
    {
      compareAtPrice: 499, stock: 30, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Grey'],
      specs: [{ label: 'PDF Base', value: '₹155 (+80% retail pricing)' }, { label: 'Pack', value: '1 Piece' }, { label: 'Finish', value: 'Transparent Embroidered Tissue Net' }],
    }
  ),
  p(
    'dc-tx-03', 'DC-TX-003', 'DeCorea Linen-Texture Sheer Window Curtain (Off-White)', 'curtains', 'Curtains',
    ['textiles', 'maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1149,
    ['/textiles/dc-tx-03-1.jpg', '/textiles/dc-tx-03-2.jpg'],
    'Linen-Look Slub Sheer Fabric',
    'Soft off-white sheer curtain panel featuring a calm, woven linen-look slub texture.',
    'Effortlessly luminous and serene, the DeCorea Linen-Texture Sheer Curtain diffuses afternoon glare into a warm gallery glow. Designed to layer gracefully behind blackout drapes or stand alone in sunlit spaces.',
    'Sheer Curtain',
    {
      compareAtPrice: 1999, stock: 24, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Off-White'],
      specs: [{ label: 'PDF Base', value: '₹641 (+80% retail pricing)' }, { label: 'Texture', value: 'Linen-Look Sheer Weave' }, { label: 'Header', value: 'Metallic Eyelets' }],
    }
  ),
  p(
    'dc-tx-04', 'DC-TX-004', 'DeCorea Foldable Slatted Dining Table Mats (Set of 2, Cream)', 'table-linen', 'Table Linen',
    ['textiles', 'dining-room', 'maison-collection', 'bestsellers', 'new-arrivals'], 1999,
    ['/textiles/dc-tx-04-1.jpg', '/textiles/dc-tx-04-2.jpg'],
    'Slatted Wood-Tone Finish with Flexible Fabric Backing',
    'Architectural foldable slatted dining mats in soft cream wood tone, designed to roll or fold neatly.',
    'Elevate weekday dinners and curated tablescapes with the DeCorea Foldable Slatted Table Mats. Their structured linear slats protect tabletops from heat and scratches while folding flat in seconds for effortless storage.',
    'Table Mats (Set of 2)',
    {
      compareAtPrice: 3399, stock: 20, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Cream'],
      specs: [{ label: 'PDF Base', value: '₹1,099 (+80% retail pricing)' }, { label: 'Set Size', value: 'Set of 2' }, { label: 'Feature', value: 'Foldable Slatted Design' }],
    }
  ),
  p(
    'dc-tx-05', 'DC-TX-005', 'DeCorea Geometric Patchwork Table Runner (Multi-Colour)', 'table-linen', 'Table Runners',
    ['textiles', 'dining-room', 'heritage-edit', 'bedroom', 'new-arrivals'], 449,
    ['/textiles/dc-tx-05-1.jpg', '/textiles/dc-tx-05-2.jpg'],
    'Printed Woven Fabric',
    'Vibrant geometric patchwork runner bringing jewel-toned mandala motifs to dining tables and consoles.',
    'Inspired by celebratory Indian textile block prints, the DeCorea Geometric Patchwork Runner adds instant colour and pattern to neutral wooden tables, bedside consoles, and sideboards.',
    'Table / Bedside Runner',
    {
      compareAtPrice: 799, stock: 28, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Multi-Colour'],
      specs: [{ label: 'PDF Base', value: '₹249 (+80% retail pricing)' }, { label: 'Motif', value: 'Geometric Patchwork Print' }, { label: 'Use', value: 'Dining & Bedside Console' }],
    }
  ),
  p(
    'dc-tx-06', 'DC-TX-006', 'DeCorea Cobalt Mosaic Tasselled Table Runner (Blue)', 'table-linen', 'Table Runners',
    ['textiles', 'dining-room', 'heritage-edit', 'maison-collection', 'bestsellers', 'new-arrivals'], 449,
    ['/textiles/dc-tx-06-1.jpg', '/textiles/dc-tx-06-2.jpg'],
    'Printed Woven Fabric with Hand-Tied Tassels',
    'Rich cobalt blue floral-tile runner finished along both edges with plush matching tassels.',
    'Channeling Mediterranean and Jaipur tilework in saturated sapphire, amber, and ivory tones, the DeCorea Cobalt Mosaic Table Runner frames dining centerpieces and entryway consoles with crisp hand-tasselled polish.',
    'Table / Bedside Runner',
    {
      compareAtPrice: 799, stock: 28, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Cobalt Blue'],
      specs: [{ label: 'PDF Base', value: '₹249 (+80% retail pricing)' }, { label: 'Detail', value: 'Hand-Tied Cobalt Tassels' }, { label: 'Motif', value: 'Blue Geometric Mosaic' }],
    }
  ),
  p(
    'dc-tx-07', 'DC-TX-007', 'DeCorea Woven Stripe Dining Placemats (Set of 4, Espresso Brown)', 'table-linen', 'Table Linen',
    ['textiles', 'dining-room', 'maison-collection', 'new-arrivals'], 799,
    ['/textiles/dc-tx-07-1.jpg', '/textiles/dc-tx-07-2.jpg'],
    'Woven Wipe-Clean PVC',
    'Set of 4 durable wipe-clean dining placemats woven in rich espresso, cocoa, and charcoal bands.',
    'Built for effortless everyday hosting, the DeCorea Woven Stripe Placemats deliver refined earthy warmth alongside water-resistant, wipe-clean convenience that pairs naturally with stoneware and wooden dining tables.',
    'Placemats (Set of 4)',
    {
      compareAtPrice: 1399, stock: 25, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Espresso Brown'],
      specs: [{ label: 'PDF Base', value: '₹449 (+80% retail pricing)' }, { label: 'Set Size', value: 'Set of 4' }, { label: 'Material', value: 'Wipe-Clean Woven PVC' }],
    }
  ),
  p(
    'dc-tx-08', 'DC-TX-008', 'DeCorea Heat-Resistant Woven Dining Placemats (Set of 4, Ombré Blue)', 'table-linen', 'Table Linen',
    ['textiles', 'dining-room', 'maison-collection', 'new-arrivals'], 799,
    ['/textiles/dc-tx-08-1.jpg', '/textiles/dc-tx-08-2.jpg'],
    'Heat-Resistant Woven PVC',
    'Coastal ombré-blue woven placemats offering heat-resistant everyday protection for dining tables.',
    'Cool bands of slate, seafoam, and chambray weave harmoniously across the DeCorea Ombré Blue Placemat Set. Engineered to resist spills and daily heat while softening table acoustics.',
    'Placemats (Set of 4)',
    {
      compareAtPrice: 1399, stock: 25, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Ombré Blue'],
      specs: [{ label: 'PDF Base', value: '₹449 (+80% retail pricing)' }, { label: 'Set Size', value: 'Set of 4' }, { label: 'Feature', value: 'Heat-Resistant & Wipe-Clean' }],
    }
  ),
  p(
    'dc-tx-09', 'DC-TX-009', 'DeCorea Botanical Hand-Woven Cotton Carpet Runner', 'rugs', 'Area Rugs',
    ['textiles', 'living-room', 'bedroom', 'maison-collection', 'genz-edit', 'bestsellers', 'new-arrivals'], 419,
    ['/textiles/dc-tx-09-1.jpg', '/textiles/dc-tx-09-2.jpg'],
    '100% Pure Hand-Woven Cotton',
    'Modern earth-toned cotton runner featuring terracotta arches, botanical leaf print, and knotted fringes.',
    'Graphic yet warm, the DeCorea Botanical Cotton Runner brings gallery-modern softness to hallways, bedside floors, and dressing corners. Hand-woven from breathable pure cotton and trimmed with braided cream tassels.',
    'Carpet Runner',
    {
      compareAtPrice: 699, stock: 22, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Sand & Terracotta'],
      specs: [{ label: 'PDF Base', value: '₹231 (+80% retail pricing)' }, { label: 'Material', value: '100% Pure Cotton' }, { label: 'Craft', value: 'Hand-Woven with Knotted Fringes' }],
    }
  ),
  p(
    'dc-tx-10', 'DC-TX-010', 'DeCorea Heritage Medallion Floor Runner Dhurrie (Navy Blue)', 'rugs', 'Area Rugs',
    ['textiles', 'heritage-edit', 'living-room', 'bedroom', 'new-arrivals'], 229,
    ['/textiles/dc-tx-10-1.jpg', '/textiles/dc-tx-10-2.jpg'],
    'Woven Cotton-Blend Dhurrie',
    'Classic midnight-navy floral medallion floor runner dhurrie finished with soft ivory end fringes.',
    'Rooted in traditional symmetrical carpet artistry, the DeCorea Heritage Medallion Dhurrie grounds foyers, bedside walkways, and prayer or reading corners in crisp navy, ivory, and warm ochre tones.',
    'Floor Runner / Dhurrie',
    {
      compareAtPrice: 399, stock: 30, featured: false, newArrival: true, isDemo: false,
      colorOptions: ['Navy Blue'],
      specs: [{ label: 'PDF Base', value: '₹128 (+80% retail pricing)' }, { label: 'Pattern', value: 'Traditional Medallion Border' }, { label: 'Trim', value: 'Ivory End Fringes' }],
    }
  ),
  p(
    'dc-tx-11', 'DC-TX-011', 'DeCorea Heritage Medallion Handmade Area Rug (Forest Green & Black)', 'rugs', 'Hand-Knotted Rugs',
    ['textiles', 'heritage-edit', 'living-room', 'bedroom', 'new-arrivals'], 329,
    ['/textiles/dc-tx-11-1.jpg', '/textiles/dc-tx-11-2.jpg'],
    'Handmade Woven Fabric Rug',
    'Statement forest-green and obsidian medallion area rug framed by intricate antique ivory borders.',
    'Designed to anchor lounges, studies, and guest bedrooms with timeless poise, the DeCorea Heritage Medallion Area Rug balances deep emerald richness with finely detailed floral scrollwork and classic fringed edges.',
    'Handmade Area Rug',
    {
      compareAtPrice: 599, stock: 24, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Forest Green & Black'],
      specs: [{ label: 'PDF Base', value: '₹184 (+80% retail pricing)' }, { label: 'Pattern', value: 'Ornate Floral Medallion' }, { label: 'Finish', value: 'Fringed Edges' }],
    }
  ),
  p(
    'dc-tx-12', 'DC-TX-012', 'DeCorea Handwoven Chindi Round Jute Rug (Multi-Ring)', 'rugs', 'Area Rugs',
    ['textiles', 'heritage-edit', 'genz-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1249,
    ['/textiles/dc-tx-12-1.jpg', '/textiles/dc-tx-12-2.jpg'],
    'Handwoven Natural Jute & Cotton Chindi',
    'Artisan circular braided jute rug accented with joyful concentric rings of crimson, indigo, and saffron.',
    'Woven by skilled hands into a dense, textured spiral, the DeCorea Chindi Round Jute Rug warms reading nooks, entry alcoves, and sunlit balconies with playful colour rooted in natural earthy fibre.',
    'Round Jute Rug',
    {
      compareAtPrice: 2199, stock: 16, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Natural Jute & Multi'],
      specs: [{ label: 'PDF Base', value: '₹697 (+80% retail pricing)' }, { label: 'Shape', value: 'Round' }, { label: 'Material', value: 'Natural Jute & Recycled Cotton Chindi' }],
    }
  ),
  p(
    'dc-tx-13', 'DC-TX-013', 'DeCorea Handloom Braided Cotton Border Rug (Beige & Black)', 'rugs', 'Area Rugs',
    ['textiles', 'maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1799,
    ['/textiles/dc-tx-13-1.jpg', '/textiles/dc-tx-13-2.jpg'],
    'Handloom Braided Natural Cotton',
    'Quiet-luxury rectangular braided cotton rug framed by a crisp charcoal-black border.',
    'Tailored for minimalist and Scandinavian-inspired Indian interiors, the DeCorea Handloom Braided Cotton Rug anchors sofas, beds, and coffee tables with calm tactile weight and timeless neutral contrast.',
    'Braided Cotton Rug',
    {
      compareAtPrice: 2999, stock: 14, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Beige & Black'],
      specs: [{ label: 'PDF Base', value: '₹995 (+80% retail pricing)' }, { label: 'Shape', value: 'Rectangular' }, { label: 'Material', value: 'Natural Braided Cotton' }],
    }
  ),
  p(
    'dc-tx-14', 'DC-TX-014', 'DeCorea Classic Braided Natural Round Jute Rug (Boho)', 'rugs', 'Area Rugs',
    ['textiles', 'maison-collection', 'heritage-edit', 'living-room', 'bedroom', 'new-arrivals'], 1049,
    ['/textiles/dc-tx-14-1.jpg', '/textiles/dc-tx-14-2.jpg'],
    '100% Braided Natural Jute',
    'Organic unbleached spiral-braided round jute rug bringing serene warmth to modern rooms.',
    'Pure, un-dyed natural fibre braided into a resilient circular weave. The DeCorea Classic Round Jute Rug layers effortlessly under sculptural accent chairs, round coffee tables, or bedside seating.',
    'Round Jute Rug',
    {
      compareAtPrice: 1799, stock: 18, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Natural Jute'],
      specs: [{ label: 'PDF Base', value: '₹588 (+80% retail pricing)' }, { label: 'Shape', value: 'Round' }, { label: 'Material', value: 'Natural Braided Jute' }],
    }
  ),
  p(
    'dc-tx-15', 'DC-TX-015', 'DeCorea Handcrafted Jute Geometric Cushion Covers (Set of 5)', 'cushions', 'Cushion Covers',
    ['textiles', 'heritage-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 559,
    ['/textiles/dc-tx-15-1.jpg', '/textiles/dc-tx-15-2.jpg', '/textiles/dc-tx-15-3.jpg'],
    'Handcrafted Jute Blend with Woven Tribal Embroidery',
    'Curated set of 5 artisanal jute cushion covers in earthy ochre, maroon, and ivory geometric weaves.',
    'Refresh an entire sofa or bed in one cohesive palette. The DeCorea Handcrafted Jute Cushion Cover Set unites tribal motifs, diamond jacquards, and chevron textures for layered, lived-in warmth.',
    'Cushion Covers (Set of 5)',
    {
      compareAtPrice: 999, stock: 24, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Ochre & Maroon'],
      specs: [{ label: 'PDF Base', value: '₹311 (+80% retail pricing)' }, { label: 'Pack', value: 'Set of 5 Covers' }, { label: 'Material', value: 'Handcrafted Jute Blend' }],
    }
  ),
  p(
    'dc-tx-16', 'DC-TX-016', 'DeCorea Lace-Trim Corduroy Cushion Cover (Slate Grey)', 'cushions', 'Cushion Covers',
    ['textiles', 'maison-collection', 'living-room', 'bedroom', 'new-arrivals'], 719,
    ['/textiles/dc-tx-16-1.jpg', '/textiles/dc-tx-16-2.jpg', '/textiles/dc-tx-16-3.jpg'],
    'Plush Ribbed Corduroy & Floral Lace Band',
    'Soft ribbed slate-grey corduroy cushion cover accented with a delicate ivory floral lace band.',
    'Pairing plush tactile corduroy ribs with romantic heirloom lacework, the DeCorea Lace-Trim Cushion Cover elevates neutral sofas, reading armchairs, and crisp white bedding.',
    'Cushion Cover',
    {
      compareAtPrice: 1299, stock: 20, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Slate Grey'],
      specs: [{ label: 'PDF Base', value: '₹399 (+80% retail pricing)' }, { label: 'Fabric', value: 'Ribbed Corduroy & Ivory Lace' }, { label: 'Care', value: 'Gentle hand wash recommended' }],
    }
  ),
  p(
    'dc-tx-17', 'DC-TX-017', 'DeCorea Tufted Diamond Lumbar Cushion Cover with Tassels (Off-White)', 'cushions', 'Decorative Cushions',
    ['textiles', 'maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 699,
    ['/textiles/dc-tx-17-2.jpg', '/textiles/dc-tx-17-1.jpg'],
    'Hand-Woven Slub Cotton with Tufted Accents & Corner Tassels',
    'Tactile off-white woven lumbar cushion cover finished with black tufted diamond dots and corner tassels.',
    'Effortlessly styled across neutral sofas, upholstered headboards, and accent chairs, the DeCorea Tufted Diamond Lumbar Cushion Cover combines crisp monochrome tufting with generously knotted ink-black corner tassels.',
    'Lumbar Cushion Cover',
    {
      compareAtPrice: 1199, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false,
      colorOptions: ['Off-White & Black'],
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (Price on Catalog in PDF — editable in /decoreapanel)' }, { label: 'Detail', value: 'Tufted Diamonds & 4 Corner Tassels' }, { label: 'Style', value: 'Woven Lumbar Cover' }],
    }
  ),
  p(
    'dc-tx-18', 'DC-TX-018', 'DeCorea Embroidered Palm Tree Woven Cushion Cover (Beige)', 'cushions', 'Cushion Covers',
    ['textiles', 'maison-collection', 'heritage-edit', 'living-room', 'bedroom', 'new-arrivals'], 649,
    ['/textiles/dc-tx-18-1.jpg', '/textiles/dc-tx-18-2.jpg', '/textiles/dc-tx-18-3.jpg'],
    'Woven Slub Linen-Look Fabric with Botanical Embroidery',
    'Serene oatmeal-beige woven cushion cover showcasing a finely embroidered olive-green palm motif.',
    'Bringing calm resort serenity into city living rooms and sunlit verandas, the DeCorea Embroidered Palm Cushion Cover pairs slubby natural-beige weave with textured botanical stitching.',
    'Cushion Cover',
    {
      compareAtPrice: 1099, stock: 22, featured: true, newArrival: true, isDemo: false,
      colorOptions: ['Natural Beige'],
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (Price on Catalog in PDF — editable in /decoreapanel)' }, { label: 'Motif', value: 'Embroidered Palm Tree' }, { label: 'Fabric', value: 'Woven Slub Fabric' }],
    }
  ),

  // ================= A. WALL ART, SCULPTURES & FIGURINES — 25 DECOREA PDF PRODUCTS (51 EXACT IMAGES, +80% PRICING) =================
  p(
    'dc-wa-01', 'DC-WA-001', 'DeCorea Royal Musician Framed Wall Art Set of 2 (13×19 in)', 'wall-art', 'Indian-Inspired Art',
    ['maison-collection', 'heritage-edit', 'living-room', 'bestsellers', 'new-arrivals'], 1799,
    ['/wallart/p02.jpg', '/wallart/p03.jpg'],
    'Wood-Finish Frame & High-Resolution Art Print',
    'Pair of Rajasthani palace musician framed prints featuring warm sandstone arches and rich saffron tones.',
    'Celebrate classic Indian courtyard art in a crisp brown wood-tone frame. Ready to hang above a sofa, console, or dining sideboard.',
    'Wall Art (Set of 2)',
    {
      compareAtPrice: 2999, stock: 16, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Size', value: '13 × 19 in (Set of 2)' }],
    }
  ),
  p(
    'dc-wa-02', 'DC-WA-002', 'DeCorea Heritage Matka Women Framed Wall Art Set of 2', 'wall-art', 'Indian-Inspired Art',
    ['heritage-edit', 'living-room', 'new-arrivals'], 1799,
    ['/wallart/p04.jpg', '/wallart/p05.jpg'],
    'Wood-Finish Frame & Matte Art Print',
    'Expressive pair of Indian folk portrait prints celebrating crimson sarees and hand-beaten brass pots.',
    'Warm ochre and vermilion brushwork bring lively cultural character to foyers, hallways, and dining walls.',
    'Wall Art (Set of 2)',
    {
      compareAtPrice: 2999, stock: 14, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Pack', value: 'Set of 2 Framed Prints' }],
    }
  ),
  p(
    'dc-wa-03', 'DC-WA-003', 'DeCorea Indian Floral Gallery Wall Art Set of 7 (9×13 in)', 'wall-art', 'Gallery Wall Sets',
    ['heritage-edit', 'maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1799,
    ['/wallart/p06.jpg', '/wallart/p07.jpg'],
    'Light Wood-Finish Frames & Botanical Art Prints',
    'Curated 7-piece Indian floral and lotus arched gallery wall set for effortless full-wall styling.',
    'Includes arched lotus motifs, Mughal floral stems, and block-print inspired border frames coordinated to hang together with zero guesswork.',
    'Gallery Set of 7',
    {
      compareAtPrice: 2999, stock: 15, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹998 (+80% retail pricing)' }, { label: 'Size', value: '9 × 13 in (Set of 7)' }],
    }
  ),
  p(
    'dc-wa-04', 'DC-WA-004', 'DeCorea Royal Haveli Arch Gallery Wall Set of 6', 'wall-art', 'Gallery Wall Sets',
    ['heritage-edit', 'living-room', 'new-arrivals'], 1799,
    ['/wallart/p08.jpg', '/wallart/p09.jpg'],
    'Natural Wood-Finish Frames & Archival Prints',
    'Six coordinated palace-arch prints featuring peacocks, carved domes, camels, and botanical vases.',
    'Frames a neutral wall instantly with classic Jaipur blues, ivory arches, and warm terracotta details.',
    'Gallery Set of 6',
    {
      compareAtPrice: 2999, stock: 14, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Pack', value: 'Set of 6 Framed Prints' }],
    }
  ),
  p(
    'dc-wa-05', 'DC-WA-005', 'DeCorea Majestic Bronze Elephant Figurine', 'sculptures', 'Sculptures & Figurines',
    ['home-decor', 'heritage-edit', 'maison-collection', 'living-room', 'bestsellers', 'new-arrivals'], 1799,
    ['/wallart/p11.jpg', '/wallart/p10.jpg', '/wallart/p22.jpg'],
    'Antique Bronze-Finish Cast Resin',
    'Detailed raised-trunk elephant sculpture finished in warm antique bronze patina on a carved tree base.',
    'A classic symbol of strength and good fortune for consoles, bookshelves, office desks, and entryway niches.',
    'Figurine',
    {
      compareAtPrice: 2999, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Finish', value: 'Antique Bronze' }],
    }
  ),
  p(
    'dc-wa-06', 'DC-WA-006', 'DeCorea Obsidian Mother & Calf Ceramic Elephant Sculpture', 'sculptures', 'Sculptures & Figurines',
    ['home-decor', 'maison-collection', 'genz-edit', 'living-room', 'bedroom', 'new-arrivals'], 1199,
    ['/wallart/p23.jpg', '/wallart/p12.jpg', '/wallart/p13.jpg'],
    'High-Gloss Glazed Ceramic',
    'Modern glossy black mother elephant cradling a smooth matte-grey calf inside her silhouette.',
    'Clean sculptural curves and high-contrast monochrome glazing make this a thoughtful housewarming or family gift.',
    'Ceramic Sculpture',
    {
      compareAtPrice: 1999, stock: 20, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Finish', value: 'Gloss Black & Dove Grey Ceramic' }],
    }
  ),
  p(
    'dc-wa-07', 'DC-WA-007', 'DeCorea Crimson Folk Peacock Framed Wall Art', 'wall-art', 'Indian-Inspired Art',
    ['heritage-edit', 'living-room', 'bedroom', 'new-arrivals'], 999,
    ['/wallart/p24.jpg', '/wallart/p15.jpg', '/wallart/p14.jpg'],
    'Natural Wood-Finish Frame & Crisp Folk Print',
    'Bold crimson-and-ivory framed peacock illustration inspired by traditional Indian folk art.',
    'Crisp white lotus vines and intricate feather linework pop sharply against deep vermilion red for a strong focal wall.',
    'Framed Print',
    {
      compareAtPrice: 1699, stock: 22, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Style', value: 'Indian Folk Peacock' }],
    }
  ),
  p(
    'dc-wa-08', 'DC-WA-008', 'DeCorea Sculpted 3D Relief Geometric Wall Art Set of 3', 'wall-art', 'Sculptural Wall Art',
    ['maison-collection', 'genz-edit', 'living-room', 'bestsellers', 'new-arrivals'], 2199,
    ['/wallart/p25.jpg', '/wallart/p17.jpg', '/wallart/p16.jpg'],
    'Layered 3D Textured Relief in Wood-Tone Frames',
    'Trio of tactile raised-relief abstract geometric frames in cream stone, rust terracotta, ochre, and matte black.',
    'Adds real physical shadow and depth to living rooms, dining walls, and home offices compared to flat posters.',
    '3D Wall Art (Set of 3)',
    {
      compareAtPrice: 3799, stock: 12, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Pack', value: 'Set of 3 Framed Reliefs' }],
    }
  ),
  p(
    'dc-wa-09', 'DC-WA-009', 'DeCorea Midnight Peacock Jharokha Framed Wall Art Set of 6', 'wall-art', 'Gallery Wall Sets',
    ['heritage-edit', 'maison-collection', 'living-room', 'bestsellers', 'new-arrivals'], 1999,
    ['/wallart/p21.jpg', '/wallart/p19.jpg', '/wallart/p18.jpg'],
    'Matte Black Frames & Fine Archival Prints',
    'Coordinated set of 6 deep-indigo jharokha arch frames featuring peacocks, brass lanterns, and botanical urns.',
    'Rich midnight blue and antique gold tones pair sharply with black floater-style frames for a dramatic living room gallery.',
    'Gallery Set of 6',
    {
      compareAtPrice: 3499, stock: 14, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Frame', value: 'Matte Black (Set of 6)' }],
    }
  ),
  p(
    'dc-wa-10', 'DC-WA-010', 'DeCorea Terracotta Sun & Arch Boho Wall Art Set of 6', 'wall-art', 'Gallery Wall Sets',
    ['genz-edit', 'maison-collection', 'living-room', 'bedroom', 'new-arrivals'], 1799,
    ['/wallart/p20.jpg'],
    'Natural Oak-Finish Frames & Matte Boho Prints',
    'Warm sunset palette of six geometric arches, sunbursts, and desert step-wells in natural oak frames.',
    'Ideal for sunny living rooms, bedrooms, and creative studios wanting soft earthy colour without visual clutter.',
    'Gallery Set of 6',
    {
      compareAtPrice: 2999, stock: 15, featured: false, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Pack', value: 'Set of 6 Framed Prints' }],
    }
  ),
  p(
    'dc-wa-11', 'DC-WA-011', 'DeCorea Artisan Nandi Decorative Figurine on Marble Base', 'sculptures', 'Sculptures & Figurines',
    ['home-decor', 'heritage-edit', 'maison-collection', 'living-room', 'new-arrivals'], 1499,
    ['/wallart/p26.jpg', '/wallart/p27.jpg'],
    'Textured Sandstone-Finish Polyresin & Marble-Look Base',
    'Serene seated Nandi figurine adorned with gilded horn tips and an inlaid mosaic saddle cloth.',
    'Designed with calm traditional proportions and warm ivory texture for pooja rooms, foyer consoles, and sideboards.',
    'Figurine',
    {
      compareAtPrice: 2499, stock: 14, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Base', value: 'Marble-Finish Rectangular Plinth' }],
    }
  ),
  p(
    'dc-wa-12', 'DC-WA-012', 'DeCorea Abstract White Flame Sculpture (200 mm)', 'sculptures', 'Sculptures & Figurines',
    ['home-decor', 'maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 899,
    ['/wallart/p29.jpg', '/wallart/p28.jpg'],
    'Textured Matte White Resin & Black Stone Base',
    'Minimalist curved flame sculpture finished in tactile chalk-white stone texture on a contrasting dark base.',
    'Clean organic form tailored for coffee tables, floating shelves, study desks, and bedside styling.',
    'Table Sculpture (200 mm)',
    {
      compareAtPrice: 1599, stock: 24, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹499 (+80% retail pricing)' }, { label: 'Height', value: '200 mm' }],
    }
  ),
  p(
    'dc-wa-13', 'DC-WA-013', 'DeCorea Botanical Songbird Framed Wall Art Set of 4', 'wall-art', 'Botanical Art',
    ['genz-edit', 'living-room', 'bedroom', 'new-arrivals'], 999,
    ['/wallart/p30.jpg'],
    'Natural Wood-Finish Frames & Vibrant Art Prints',
    'Joyful set of four framed garden songbird illustrations bursting with bright wildflowers.',
    'Instantly warms neutral reading corners, hallways, and dining alcoves with crisp hand-painted botanical colour.',
    'Wall Art (Set of 4)',
    {
      compareAtPrice: 1799, stock: 18, featured: false, newArrival: true, isDemo: false,
      specs: [{ label: 'Pricing Note', value: 'Indicative estimate (editable in /decoreapanel)' }, { label: 'Pack', value: 'Set of 4 Framed Prints' }],
    }
  ),
  p(
    'dc-wa-14', 'DC-WA-014', 'DeCorea Boho Botanical Arch Framed Wall Art Set of 4', 'wall-art', 'Botanical Art',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'new-arrivals'], 989,
    ['/wallart/p31.jpg'],
    'Light Oak-Finish Frames & Pastel Matte Prints',
    'Soft sage-green arched floral prints featuring lavender, marigold, and meadow stems in light wood frames.',
    'A calm, breezy quartet well suited to serene bedrooms, powder rooms, and minimalist living spaces.',
    'Wall Art (Set of 4)',
    {
      compareAtPrice: 1699, stock: 20, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹549 (+80% retail pricing)' }, { label: 'Pack', value: 'Set of 4 Framed Prints' }],
    }
  ),
  p(
    'dc-wa-15', 'DC-WA-015', 'DeCorea Golden Moon Landscape Framed Wall Art Set of 4 (10×13 in)', 'wall-art', 'Framed Art Prints',
    ['maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1799,
    ['/wallart/p33.jpg', '/wallart/p32.jpg'],
    'Wood-Finish Frames & Archival Landscape Prints',
    'Moody four-piece twilight landscape set pairing luminous full moons with deep indigo mountains and rivers.',
    'Balanced contrast between radiant gold moons and midnight silhouettes adds quiet drama to bedrooms and lounges.',
    'Wall Art (Set of 4)',
    {
      compareAtPrice: 2999, stock: 16, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Size', value: '10 × 13 in (Set of 4)' }],
    }
  ),
  p(
    'dc-wa-16', 'DC-WA-016', 'DeCorea Indian Haveli Courtyard Framed Wall Art Set of 4 (10×13 in)', 'wall-art', 'Indian-Inspired Art',
    ['heritage-edit', 'living-room', 'dining-room', 'new-arrivals'], 1799,
    ['/wallart/p35.jpg', '/wallart/p34.jpg'],
    'Wood-Finish Frames & Fine Art Prints',
    'Vibrant four-frame collection of carved Udaipur balconies, lake views, and painted heritage doorways.',
    'Brings warm architectural storytelling and rich Indian jewel tones into foyers and dining rooms.',
    'Wall Art (Set of 4)',
    {
      compareAtPrice: 2999, stock: 16, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Size', value: '10 × 13 in (Set of 4)' }],
    }
  ),
  p(
    'dc-wa-17', 'DC-WA-017', 'DeCorea Gold-Leaf Sakura Bird Framed Wall Art Set of 2 (10×13 in)', 'wall-art', 'Framed Art Prints',
    ['maison-collection', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1439,
    ['/wallart/p37.jpg', '/wallart/p36.jpg'],
    'Slim Wood-Finish Frames & Gold-Foil Accent Prints',
    'Serene two-piece teal and gold-leaf wall painting set depicting cherry blossoms and resting songbirds.',
    'Luminous gilded highlights soften deep slate-teal backdrops for calm, polished styling above headboards and consoles.',
    'Wall Art (Set of 2)',
    {
      compareAtPrice: 2499, stock: 18, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹799 (+80% retail pricing)' }, { label: 'Size', value: '10 × 13 in (Set of 2)' }],
    }
  ),
  p(
    'dc-wa-18', 'DC-WA-018', 'DeCorea Nocturne Pianist Gallery Wrap Canvas (20×30 in)', 'wall-art', 'Original Oil Paintings',
    ['maison-collection', 'living-room', 'bedroom', 'new-arrivals'], 3599,
    ['/wallart/p39.jpg', '/wallart/p38.jpg'],
    'Gallery-Wrapped Stretched Canvas',
    'Large-format expressive gallery-wrap canvas of a pianist bathed in bold amber, crimson, and cobalt brushstrokes.',
    'Stretched cleanly across deep wooden edges with no outer frame required for a clean contemporary gallery look.',
    'Gallery Canvas (20×30 in)',
    {
      compareAtPrice: 5999, stock: 10, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹1,995 (+80% retail pricing)' }, { label: 'Size', value: '20 × 30 in' }],
    }
  ),
  p(
    'dc-wa-19', 'DC-WA-019', 'DeCorea Moonlight Shore Lantern Canvas Wall Art (12×18 in)', 'wall-art', 'Framed Art Prints',
    ['genz-edit', 'bedroom', 'living-room', 'new-arrivals'], 1799,
    ['/wallart/p41.jpg', '/wallart/p40.jpg'],
    'Gallery-Wrapped Stretched Canvas',
    'Atmospheric coastal night canvas pairing glowing lantern light with sweeping moonlit waves.',
    'Deep midnight blues and warm shoreline amber create a restful focal piece for bedrooms and reading corners.',
    'Canvas Art (12×18 in)',
    {
      compareAtPrice: 2999, stock: 14, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Size', value: '12 × 18 in' }],
    }
  ),
  p(
    'dc-wa-20', 'DC-WA-020', 'DeCorea Vibrant Impasto Peacock Canvas Wall Art (50×50 cm)', 'wall-art', 'Abstract Art',
    ['heritage-edit', 'living-room', 'bestsellers', 'new-arrivals'], 1529,
    ['/wallart/p43.jpg', '/wallart/p42.jpg'],
    'Square Gallery-Wrapped Canvas',
    'Richly textured square canvas capturing a peacock in fiery marigold, tangerine, and emerald-teal brushstrokes.',
    'Creates unmistakable warmth and colour movement against plain cream, white, or charcoal living room walls.',
    'Square Canvas (50×50 cm)',
    {
      compareAtPrice: 2699, stock: 16, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹849 (+80% retail pricing)' }, { label: 'Size', value: '50 × 50 cm' }],
    }
  ),
  p(
    'dc-wa-21', 'DC-WA-021', 'DeCorea Amalfi Aesthetic Boho Wall Art Set of 3 (10×13 in)', 'wall-art', 'Framed Triptychs',
    ['genz-edit', 'bedroom', 'living-room', 'new-arrivals'], 1349,
    ['/wallart/p45.jpg', '/wallart/p44.jpg'],
    'Natural Wood-Finish Frames & Matte Prints',
    'Playful pastel-pink triptych combining minimalist portrait art, coastal Italy postcard charm, and striped candles.',
    'Made for modern apartments, dressing corners, and gallery shelves looking for bright, cheerful personality.',
    'Wall Art (Set of 3)',
    {
      compareAtPrice: 2399, stock: 18, featured: false, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹749 (+80% retail pricing)' }, { label: 'Size', value: '10 × 13 in (Set of 3)' }],
    }
  ),
  p(
    'dc-wa-22', 'DC-WA-022', 'DeCorea Minimalist Abstract Botanical Wall Art Set of 3 (13×19 in)', 'wall-art', 'Framed Triptychs',
    ['maison-collection', 'genz-edit', 'living-room', 'bedroom', 'bestsellers', 'new-arrivals'], 1799,
    ['/wallart/p47.jpg', '/wallart/p46.jpg'],
    'Light Oak-Finish Frames & Archival Prints',
    'Calm triptych of organic sage, terracotta, and sand abstract forms layered with delicate leaf line art.',
    'Fits seamlessly into modern neutral, Japandi, and Scandinavian-inspired living rooms and bedrooms.',
    'Wall Art (Set of 3)',
    {
      compareAtPrice: 2999, stock: 20, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹999 (+80% retail pricing)' }, { label: 'Size', value: '13 × 19 in (Set of 3)' }],
    }
  ),
  p(
    'dc-wa-23', 'DC-WA-023', 'DeCorea Handwoven Banana Fiber Fan Wall Decor', 'wall-art', 'Sculptural Wall Art',
    ['home-decor', 'heritage-edit', 'maison-collection', 'living-room', 'bedroom', 'new-arrivals'], 989,
    ['/wallart/p49.jpg', '/wallart/p48.jpg'],
    '100% Handwoven Natural Banana Fiber',
    'Artisan fan-shaped woven wall hanging finished with dense natural fringed edges.',
    'Lightweight, earthy, and effortlessly textured — hang solo above a console or layer beside framed prints.',
    'Woven Wall Hanging',
    {
      compareAtPrice: 1699, stock: 22, featured: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹549 (+80% retail pricing)' }, { label: 'Material', value: 'Natural Banana Fiber' }],
    }
  ),
  p(
    'dc-wa-24', 'DC-WA-024', 'DeCorea Sculpted Obsidian Stag Head Wall Hook', 'sculptures', 'Sculptures & Figurines',
    ['home-decor', 'genz-edit', 'living-room', 'bedroom', 'new-arrivals'], 79,
    ['/wallart/p50.jpg', '/wallart/p51.jpg'],
    'Matte Black Moulded Resin (Self-Adhesive Mount)',
    'Decorative matte-black stag head wall hook blending crisp sculptural antlers with everyday utility.',
    'Holds keys, scarves, lightweight bags, or jewellery while adding a bold monochrome wall accent with no drilling.',
    'Wall Hook Decor',
    {
      compareAtPrice: 149, stock: 40, featured: false, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹41 (+80% retail pricing)' }, { label: 'Mount', value: 'Self-Adhesive Decorative Hook' }],
    }
  ),
  p(
    'dc-wa-25', 'DC-WA-025', 'DeCorea Square Gold & Black Abstract Metal Wall Art (45×45 cm)', 'wall-art', 'Sculptural Wall Art',
    ['home-decor', 'maison-collection', 'living-room', 'dining-room', 'bestsellers', 'new-arrivals'], 2359,
    ['/wallart/p52.jpg'],
    'Hand-Welded Iron, Textured Brass Finish & Accent Mirror',
    'Contemporary square wall sculpture combining laser-cut matte-black discs, hammered gold circles, and a round accent mirror.',
    'Delivers strong metallic geometry and reflective sparkle in entryways, dining rooms, and modern living spaces.',
    'Metal Wall Art (45×45 cm)',
    {
      compareAtPrice: 3999, stock: 12, featured: true, bestseller: true, newArrival: true, isDemo: false,
      specs: [{ label: 'PDF Base', value: '₹1,311 (+80% retail pricing)' }, { label: 'Size', value: '45 × 45 cm' }],
    }
  ),

];
