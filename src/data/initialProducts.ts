import { Product } from '../types';
import { DECOREA_CATALOGUE } from './decoreaCatalogue';

/** Default luxury home decor catalogue shipped with DeCorea. */
export const STORE_CATALOGUE: Product[] = DECOREA_CATALOGUE;

/** Products a brand-new store starts with. */
export const INITIAL_PRODUCTS: Product[] = STORE_CATALOGUE;

/** Legacy demo IDs removed during catalogue updates. */
export const LEGACY_DEMO_PRODUCT_IDS: string[] = [];
