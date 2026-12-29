import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, withTimeout } from '../config/firebase';

const WISHLIST_COLLECTION = 'wishlists';

export interface WishlistSnapshotResult {
  productIds: string[];
  updatedAt: number;
  exists: boolean;
  fromCache: boolean;
}

export async function getUserWishlist(userId: string): Promise<string[]> {
  try {
    const docRef = doc(db, WISHLIST_COLLECTION, userId);
    const snap = await withTimeout(getDoc(docRef), 8000);
    if (snap.exists()) {
      const ids = snap.data().productIds;
      return Array.isArray(ids) ? ids : [];
    }
  } catch (err) {
    console.warn('Error reading user wishlist:', err);
  }
  return [];
}

export function subscribeToUserWishlist(
  userId: string,
  onData: (result: WishlistSnapshotResult) => void
): () => void {
  const docRef = doc(db, WISHLIST_COLLECTION, userId);
  return onSnapshot(
    docRef,
    (snap) => {
      const fromCache = snap.metadata.fromCache;
      if (snap.exists()) {
        const data = snap.data();
        onData({
          productIds: Array.isArray(data.productIds) ? data.productIds : [],
          updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
          exists: true,
          fromCache,
        });
      } else {
        onData({
          productIds: [],
          updatedAt: 0,
          exists: false,
          fromCache,
        });
      }
    },
    (err) => {
      console.warn('Wishlist subscription error:', err);
    }
  );
}

export async function saveUserWishlist(
  userId: string,
  productIds: string[],
  updatedAt = Date.now()
): Promise<void> {
  try {
    const docRef = doc(db, WISHLIST_COLLECTION, userId);
    await withTimeout(setDoc(docRef, { productIds, updatedAt }, { merge: true }), 8000);
  } catch (err) {
    console.warn('Error saving user wishlist:', err);
  }
}
