import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { subscribeToUserWishlist, saveUserWishlist } from '../services/wishlistService';
import { getAllProducts } from '../services/productService';

interface WishlistContextType {
  wishlistIds: string[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);
const GUEST_WISHLIST_KEY = 'vb_wishlist_ids';
const USER_WISHLIST_PREFIX = 'decorea_wishlist_';

const getWishlistKey = (uid: string | null) =>
  uid ? `${USER_WISHLIST_PREFIX}${uid}` : GUEST_WISHLIST_KEY;

const readStoredIds = (key: string): string[] => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

const writeStoredIds = (uid: string | null, ids: string[]) => {
  try {
    localStorage.setItem(getWishlistKey(uid), JSON.stringify(ids));
  } catch {
    /* ignore */
  }
};

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const uid = user?.uid || null;

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readStoredIds(GUEST_WISHLIST_KEY));
  const hydratedUidRef = useRef<string | null>(null);
  const lastSyncedTsRef = useRef<number>(0);
  const prevUidRef = useRef<string | null>(null);
  const idsRef = useRef<string[]>(wishlistIds);

  useEffect(() => {
    idsRef.current = wishlistIds;
  }, [wishlistIds]);

  const persistWishlist = useCallback(
    (nextIds: string[], forceCloud = false) => {
      writeStoredIds(uid, nextIds);
      if (uid && (forceCloud || hydratedUidRef.current === uid)) {
        const ts = Date.now();
        lastSyncedTsRef.current = ts;
        saveUserWishlist(uid, nextIds, ts).catch(() => undefined);
      }
    },
    [uid]
  );

  // Switch between guest wishlist and real-time per-user Firestore wishlist
  useEffect(() => {
    if (!uid) {
      hydratedUidRef.current = null;
      lastSyncedTsRef.current = 0;
      if (prevUidRef.current) {
        setWishlistIds(readStoredIds(GUEST_WISHLIST_KEY));
      }
      prevUidRef.current = null;
      return;
    }

    const comingFromGuest = prevUidRef.current === null;
    prevUidRef.current = uid;
    hydratedUidRef.current = null;
    lastSyncedTsRef.current = 0;

    // Instant cached display for this specific user while Firestore connects
    const userCached = readStoredIds(getWishlistKey(uid));
    setWishlistIds(userCached);

    const unsub = subscribeToUserWishlist(uid, ({ productIds, updatedAt, exists, fromCache }) => {
      if (hydratedUidRef.current !== uid) {
        if (lastSyncedTsRef.current > 0 && updatedAt < lastSyncedTsRef.current) {
          hydratedUidRef.current = uid;
          return;
        }
        const guestIds = comingFromGuest ? readStoredIds(GUEST_WISHLIST_KEY) : [];

        if (guestIds.length > 0) {
          // Merge guest likes into cloud wishlist ONCE and clear guest key
          const merged = Array.from(new Set([...productIds, ...guestIds]));
          hydratedUidRef.current = uid;
          try {
            localStorage.removeItem(GUEST_WISHLIST_KEY);
          } catch {
            /* ignore */
          }
          const ts = Date.now();
          lastSyncedTsRef.current = ts;
          setWishlistIds(merged);
          writeStoredIds(uid, merged);
          saveUserWishlist(uid, merged, ts).catch(() => undefined);
        } else if (exists) {
          // Cloud wishlist is the single source of truth across all devices (even if empty!)
          hydratedUidRef.current = uid;
          lastSyncedTsRef.current = updatedAt;
          setWishlistIds(productIds);
          writeStoredIds(uid, productIds);
        } else if (!fromCache) {
          hydratedUidRef.current = uid;
          const seed = userCached;
          const ts = Date.now();
          lastSyncedTsRef.current = ts;
          setWishlistIds(seed);
          writeStoredIds(uid, seed);
          if (seed.length > 0) {
            saveUserWishlist(uid, seed, ts).catch(() => undefined);
          }
        }
        return;
      }

      if (updatedAt > lastSyncedTsRef.current) {
        lastSyncedTsRef.current = updatedAt;
        setWishlistIds(productIds);
        writeStoredIds(uid, productIds);
      }
    });

    return () => unsub();
  }, [uid]);

  // Drop saved ids whose product no longer exists (or is hidden), so the heart count is always real
  const [validIds, setValidIds] = useState<Set<string> | null>(null);
  useEffect(() => {
    const load = () =>
      getAllProducts()
        .then((list) => setValidIds(new Set(list.filter((p) => p.active !== false).map((p) => p.id))))
        .catch(() => {});
    load();
    window.addEventListener('b4p_store_data_changed', load);
    return () => window.removeEventListener('b4p_store_data_changed', load);
  }, []);

  useEffect(() => {
    if (!validIds || validIds.size === 0) return;
    if (uid && hydratedUidRef.current !== uid) return;
    const prev = idsRef.current;
    const next = prev.filter((id) => validIds.has(id));
    if (next.length !== prev.length) {
      setWishlistIds(next);
      persistWishlist(next);
    }
  }, [validIds, wishlistIds.length, uid, persistWishlist]);

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  const toggleWishlist = (productId: string) => {
    const prev = idsRef.current;
    const next = prev.includes(productId)
      ? prev.filter((id) => id !== productId)
      : [...prev, productId];
    setWishlistIds(next);
    persistWishlist(next, true);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        isInWishlist,
        toggleWishlist,
        wishlistCount: wishlistIds.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
