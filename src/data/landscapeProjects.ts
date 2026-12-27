import { BotanicalProject } from '../types';

/** DeCorea interior styling & residential curation showcases (replaces legacy landscaping data). */
export const LANDSCAPE_PROJECTS: BotanicalProject[] = [
  {
    id: 'dc-proj-1',
    title: 'Warm Minimalist Living Salon',
    location: 'New Delhi · Private Residence',
    category: 'Living Room Styling',
    image: '/decor/img-18.jpg',
    description:
      'Layered antique brass-mesh lanterns, sculptural matte-white figurines, and warm ambient lighting curated to frame serene neutral architecture.',
    speciesCount: 6,
    plantHighlights: [
      'Heritage Brass-Mesh Lantern Set (Set of 2)',
      'Thinker Reading Figurine Sculpture',
      'Noir Matte Black Floor Lamp with Linen Shade',
      'Royal Heritage Carved Wooden Serving Tray',
    ],
    tag: 'Signature Curation',
    featured: true,
    segment: 'private',
    gallery: ['/decor/img-18.jpg', '/decor/img-24.jpg', '/lighting/dc-lt-07-1.jpg'],
    active: true,
  },
  {
    id: 'dc-proj-2',
    title: 'Quiet Evening Dining Table',
    location: 'Mumbai · Entertaining Suite',
    category: 'Dining & Tableware',
    image: '/dining/dc-dn-22-1.jpg',
    description:
      'A refined monochrome tablescape pairing fluted floral porcelain dinnerware with hand-painted cobalt tea service and weighted crystal whiskey tumblers.',
    speciesCount: 5,
    plantHighlights: [
      'Monochrome Fluted Floral Dinner Set',
      'Indigo Petal Handcrafted Ceramic Tea Set',
      'Crown Cut Crystal Whiskey Glasses (Set of 6)',
      'Heirloom Gold Filigree Boat Decorative Tray',
    ],
    tag: 'Dining Edit',
    featured: true,
    segment: 'private',
    gallery: ['/dining/dc-dn-22-1.jpg', '/dining/dc-dn-16-1.jpg', '/dining/dc-dn-17-1.jpg'],
    active: true,
  },
  {
    id: 'dc-proj-3',
    title: 'Soft Ambient Bedroom Sanctuary',
    location: 'Bengaluru · Modern Apartment',
    category: 'Lighting & Accents',
    image: '/lighting/dc-lt-05-1.jpg',
    description:
      'Tactile origami-pleated mushroom lighting paired with oval faceted crystal bedside glow and golden butterfly accents for restorative evenings.',
    speciesCount: 4,
    plantHighlights: [
      'Blush Pleated Mushroom Table Lamp',
      'Aurelle Sculptural Oval Crystal & Brass Table Lamp',
      'Papillon Golden Butterfly Crystal LED Lamp',
      'Botanical Leaf USB Rechargeable Table Lamp',
    ],
    tag: 'Lighting Edit',
    featured: true,
    segment: 'private',
    gallery: ['/lighting/dc-lt-05-1.jpg', '/lighting/dc-lt-01-1.jpg', '/decor/img-39.jpg'],
    active: true,
  },
];
