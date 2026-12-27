import { Category } from '../types';
import { INITIAL_CATEGORIES } from '../data/initialCategories';

const LOCAL_STORAGE_KEY = 'decorea_categories_db_v5';

const emitStoreDataChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('b4p_store_data_changed', { detail: { type: 'categories' } }));
  }
};

const getLocalCategories = (): Category[] => {
  if (typeof window === 'undefined') return INITIAL_CATEGORIES;
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore */
  }
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_CATEGORIES));
  } catch {
    /* ignore */
  }
  return INITIAL_CATEGORIES;
};

const setLocalCategories = (cats: Category[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cats));
    emitStoreDataChanged();
  } catch {
    /* ignore */
  }
};

export const getCachedCategories = (): Category[] => getLocalCategories();

export async function seedCategoriesIfEmpty(): Promise<void> {
  getLocalCategories();
}

export async function getAllCategories(): Promise<Category[]> {
  return getLocalCategories().sort((a, b) => (a.order || 0) - (b.order || 0));
}

export const getCategories = getAllCategories;

export async function saveCategory(category: Partial<Category> & { name: string }): Promise<string> {
  const id =
    category.id ||
    category.slug ||
    category.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  const catData: Category = {
    id,
    name: category.name,
    slug: category.slug || id,
    description: category.description || '',
    image: category.image || INITIAL_CATEGORIES[0].image,
    featured: Boolean(category.featured),
    order: category.order ?? 10,
    subCategories: category.subCategories || [],
    active: category.active !== undefined ? category.active : true,
  };
  const current = getLocalCategories();
  const idx = current.findIndex((c) => c.id === id);
  const updated = idx >= 0 ? current.map((c, i) => (i === idx ? catData : c)) : [...current, catData];
  setLocalCategories(updated);
  return id;
}

export async function deleteCategory(id: string): Promise<void> {
  setLocalCategories(getLocalCategories().filter((c) => c.id !== id));
}

export async function deleteAllCategories(): Promise<void> {
  setLocalCategories([]);
}

export async function restoreInitialCategories(): Promise<Category[]> {
  setLocalCategories(INITIAL_CATEGORIES);
  return INITIAL_CATEGORIES;
}
