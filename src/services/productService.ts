import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { db, withTimeout } from '../config/firebase';
import { Product } from '../types';
import { DECOREA_CATALOGUE } from '../data/decoreaCatalogue';

const LOCAL_STORAGE_KEY = 'decorea_products_db_v13';
const DELETED_IDS_KEY = 'decorea_deleted_product_ids_v13';
const PRODUCTS_COLLECTION = 'products';
const stripUndefined = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));
let lastEmptyProductsCheck = 0;

const emitStoreDataChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('b4p_store_data_changed', { detail: { type: 'products' } }));
  }
};

const getDeletedIds = (): Set<string> => {
  try {
    const saved = localStorage.getItem(DELETED_IDS_KEY);
    if (saved) {
      const arr = JSON.parse(saved);
      if (Array.isArray(arr)) return new Set(arr);
    }
  } catch {
    /* ignore */
  }
  return new Set();
};

const saveDeletedIds = (set: Set<string>) => {
  try {
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
  } catch {
    /* ignore */
  }
};

const getLocalProducts = (): Product[] => {
  const deletedIds = getDeletedIds();
  if (typeof window === 'undefined') return DECOREA_CATALOGUE;
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((p) => p && p.id && !deletedIds.has(p.id));
      }
    }
  } catch {
    /* ignore */
  }
  // Seed initial DeCorea catalogue once
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DECOREA_CATALOGUE));
  } catch {
    /* ignore */
  }
  return DECOREA_CATALOGUE.filter((p) => !deletedIds.has(p.id));
};

const setLocalProducts = (products: Product[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
    emitStoreDataChanged();
  } catch (err) {
    console.warn('Error saving DeCorea products locally:', err);
  }
};

export const getCachedProducts = (): Product[] => getLocalProducts();

export async function seedProductsIfEmpty(): Promise<void> {
  getLocalProducts();
}

export async function getAllProducts(): Promise<Product[]> {
  const local = getLocalProducts();
  const deleted = getDeletedIds();
  if (Date.now() - lastEmptyProductsCheck < 20000) return local;
  try {
    const snap = await withTimeout(getDocs(collection(db, PRODUCTS_COLLECTION)), 5000);
    if (!snap.empty) {
      lastEmptyProductsCheck = 0;
      const byId = new Map<string, Product>();
      local.forEach((p) => byId.set(p.id, p));
      snap.forEach((d) => {
        const data = { id: d.id, ...(d.data() as Product) };
        if (data?.id && !deleted.has(data.id)) {
          const ex = byId.get(data.id);
          if (!ex || (data.updatedAt || 0) >= (ex.updatedAt || 0)) {
            byId.set(data.id, data);
          }
        }
      });
      const merged = Array.from(byId.values());
      try { localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    }
    lastEmptyProductsCheck = Date.now();
  } catch {
    lastEmptyProductsCheck = Date.now();
    /* fallback cleanly to local cache */
  }
  return local;
}

export async function getProducts(category?: string): Promise<Product[]> {
  const all = getLocalProducts();
  if (!category || category === 'all' || category === 'shop-all') return all;
  const q = category.toLowerCase();
  return all.filter(
    (p) =>
      p.category === category ||
      (p.tags || []).some((t) => t.toLowerCase() === q) ||
      (p.collections || []).some((c) => c.toLowerCase() === q)
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = getLocalProducts();
  const normalized = (slug || '').toLowerCase().trim();
  return (
    all.find(
      (p) =>
        (p.slug && p.slug.toLowerCase().trim() === normalized) ||
        (p.id && p.id.toLowerCase().trim() === normalized)
    ) || null
  );
}

export async function getProductById(id: string): Promise<Product | null> {
  return getLocalProducts().find((p) => p.id === id) || null;
}

export async function saveProduct(
  product: Partial<Product> & { name: string; price: number }
): Promise<string> {
  const slug =
    product.slug?.trim() ||
    product.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  const id = product.id || `dc-${Date.now()}`;

  const productData: Product = {
    ...(product as Product),
    id,
    name: product.name.trim(),
    slug,
    shortDescription: product.shortDescription || '',
    description: product.description || product.shortDescription || '',
    price: Number(product.price) || 0,
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    stock: product.stock !== undefined ? Number(product.stock) : 12,
    sku: product.sku || `DC-${Date.now().toString().slice(-5)}`,
    category: product.category || 'home-decor',
    subCategory: product.subCategory || '',
    images:
      product.images && product.images.length > 0
        ? product.images
        : ['https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=1200&q=85'],
    rating: product.rating || 5.0,
    reviewCount: product.reviewCount || 0,
    plantType: product.plantType || product.category || 'Home Decor',
    plantSize: product.plantSize || (product.variants?.[0]?.size ?? 'Standard'),
    variants:
      product.variants && product.variants.length > 0
        ? product.variants
        : [{ size: product.plantSize || 'Standard', price: Number(product.price) || 0, compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined }],
    lightRequirement: product.lightRequirement || 'Bright Indirect Light',
    wateringFrequency: product.wateringFrequency || 'Once a week',
    maintenanceLevel: product.maintenanceLevel || 'Easy',
    location: product.location || 'Living Room',
    indoorOutdoor: product.indoorOutdoor || 'Indoor',
    petFriendly: true,
    featured: Boolean(product.featured),
    bestseller: Boolean(product.bestseller),
    newArrival: product.newArrival !== undefined ? Boolean(product.newArrival) : true,
    active: product.active !== undefined ? product.active : true,
    tags: product.tags || [product.category || 'home-decor'],
    careInstructions: product.careInstructions || {
      light: 'Display away from harsh direct sunlight.',
      water: 'Dust softly with a dry microfiber cloth.',
      temperature: 'Indoor climate controlled.',
      fertilizer: 'Avoid abrasive cleaners.',
      tips: 'Handcrafted artisan edition.',
    },
    createdAt: product.createdAt || Date.now(),
    updatedAt: Date.now(),
  };

  const deleted = getDeletedIds();
  deleted.delete(id);
  saveDeletedIds(deleted);

  const current = getLocalProducts();
  const idx = current.findIndex((p) => p.id === id);
  const updated = idx >= 0 ? current.map((p, i) => (i === idx ? productData : p)) : [productData, ...current];
  setLocalProducts(updated);
  try {
    await withTimeout(setDoc(doc(db, PRODUCTS_COLLECTION, id), stripUndefined(productData), { merge: true }), 8000);
  } catch (err) {
    console.warn('Firestore product save skipped (saved locally):', err);
  }
  return id;
}

export async function deleteProduct(id: string): Promise<void> {
  const deleted = getDeletedIds();
  deleted.add(id);
  saveDeletedIds(deleted);
  setLocalProducts(getLocalProducts().filter((p) => p.id !== id));
  try {
    await withTimeout(deleteDoc(doc(db, PRODUCTS_COLLECTION, id)), 8000);
  } catch (err) {
    console.warn('Firestore product delete skipped (removed locally):', err);
  }
}

export async function deleteAllProducts(): Promise<void> {
  const deleted = getDeletedIds();
  for (const p of getLocalProducts()) deleted.add(p.id);
  saveDeletedIds(deleted);
  setLocalProducts([]);
}

export async function resetCatalogueToDefaults(): Promise<Product[]> {
  try {
    localStorage.removeItem(DELETED_IDS_KEY);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DECOREA_CATALOGUE));
    emitStoreDataChanged();
  } catch {
    /* ignore */
  }
  return DECOREA_CATALOGUE;
}

export async function updateProductStock(id: string, newStock: number): Promise<void> {
  const updated = getLocalProducts().map((p) =>
    p.id === id ? { ...p, stock: Math.max(0, newStock), updatedAt: Date.now() } : p
  );
  setLocalProducts(updated);
}

export async function deductProductStock(productId: string, quantity: number): Promise<void> {
  const updated = getLocalProducts().map((p) =>
    p.id === productId ? { ...p, stock: Math.max(0, p.stock - quantity), updatedAt: Date.now() } : p
  );
  setLocalProducts(updated);
}
