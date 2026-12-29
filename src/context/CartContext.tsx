import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Product, CartItem, Coupon, StoredCartItem } from '../types';
import { useStoreSettings } from './StoreSettingsContext';
import { useAuth } from './AuthContext';
import { validateCoupon } from '../services/couponService';
import { getAllProducts } from '../services/productService';
import { saveUserCartCloud } from '../services/authService';
import { isPlantCategory } from '../utils/gst';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCharge: number;
  tax: number;
  total: number;
  appliedCoupon: Coupon | null;
  couponMessage: string | null;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  addToCart: (
    product: Product,
    quantity?: number,
    selectedPotColor?: string,
    selectedSize?: string,
    selectedWeight?: string,
    unitPrice?: number
  ) => void;
  removeFromCart: (productId: string, selectedSize?: string, selectedWeight?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string, selectedWeight?: string) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = 'vb_cart_items';
const GUEST_COUPON_KEY = 'vb_applied_coupon';
const USER_CART_PREFIX = 'decorea_cart_';
const USER_COUPON_PREFIX = 'decorea_coupon_';

const getCartKey = (uid: string | null) => (uid ? `${USER_CART_PREFIX}${uid}` : GUEST_CART_KEY);
const getCouponKey = (uid: string | null) => (uid ? `${USER_COUPON_PREFIX}${uid}` : GUEST_COUPON_KEY);

const getItemKey = (item: {
  product?: { id: string };
  productId?: string;
  selectedPotColor?: string;
  selectedSize?: string;
  selectedWeight?: string;
}) => {
  const pid = item.product?.id || item.productId || '';
  return `${pid}_${item.selectedPotColor || ''}_${item.selectedSize || ''}_${item.selectedWeight || ''}`;
};

const readStoredItems = (key: string): CartItem[] => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => i && i.product && i.product.id) : [];
  } catch {
    return [];
  }
};

const readStoredCoupon = (key: string): Coupon | null => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as Coupon) : null;
  } catch {
    return null;
  }
};

const writeStoredCart = (uid: string | null, items: CartItem[], coupon: Coupon | null) => {
  try {
    localStorage.setItem(getCartKey(uid), JSON.stringify(items));
    if (coupon) localStorage.setItem(getCouponKey(uid), JSON.stringify(coupon));
    else localStorage.removeItem(getCouponKey(uid));
  } catch {
    /* ignore */
  }
};

const toStoredCartItems = (items: CartItem[]): StoredCartItem[] =>
  items.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
    selectedPotColor: item.selectedPotColor,
    selectedSize: item.selectedSize,
    selectedWeight: item.selectedWeight,
    unitPrice: item.unitPrice ?? item.product.price,
    name: item.product.name,
    slug: item.product.slug,
    image: item.product.images?.[0] || '',
    price: item.product.price,
    compareAtPrice: item.product.compareAtPrice,
    sku: item.product.sku,
    category: item.product.category,
    stock: item.product.stock,
  }));

const hydrateStoredCartItems = (stored: StoredCartItem[], catalogue: Map<string, Product>): CartItem[] =>
  stored
    .filter((s) => s && s.productId && s.quantity > 0)
    .map((s) => {
      const live = catalogue.get(s.productId);
      const fallbackProduct: Product = live || {
        id: s.productId,
        name: s.name || 'DeCorea Piece',
        slug: s.slug || s.productId,
        sku: s.sku || s.productId,
        category: s.category || 'Home Decor',
        shortDescription: '',
        description: '',
        price: s.price ?? s.unitPrice ?? 0,
        compareAtPrice: s.compareAtPrice,
        images: s.image ? [s.image] : [],
        stock: s.stock ?? Math.max(10, s.quantity),
        active: true,
        rating: 0,
        reviewCount: 0,
        plantType: 'Decor',
        lightRequirement: 'Bright Indirect Light',
        wateringFrequency: 'Once a week',
        maintenanceLevel: 'Easy',
        location: 'Living Room',
        indoorOutdoor: 'Indoor',
        petFriendly: true,
        featured: false,
        bestseller: false,
        newArrival: false,
        tags: [],
      };
      return {
        product: fallbackProduct,
        quantity: Math.max(1, Math.min(fallbackProduct.stock || 99, s.quantity)),
        selectedPotColor: s.selectedPotColor,
        selectedSize: s.selectedSize,
        selectedWeight: s.selectedWeight,
        unitPrice: s.unitPrice ?? fallbackProduct.price,
      };
    });

const mergeCartLists = (base: CartItem[], incoming: CartItem[]): CartItem[] => {
  const map = new Map<string, CartItem>();
  base.forEach((item) => map.set(getItemKey(item), { ...item }));
  incoming.forEach((item) => {
    const key = getItemKey(item);
    const existing = map.get(key);
    if (existing) {
      const maxStock = item.product.stock || existing.product.stock || 99;
      map.set(key, {
        ...existing,
        quantity: Math.min(maxStock, existing.quantity + item.quantity),
      });
    } else {
      map.set(key, { ...item });
    }
  });
  return Array.from(map.values());
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings } = useStoreSettings();
  const { user } = useAuth();
  const uid = user?.uid || null;

  const [items, setItems] = useState<CartItem[]>(() => readStoredItems(GUEST_CART_KEY));
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => readStoredCoupon(GUEST_COUPON_KEY));
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);

  const catalogueRef = useRef<Map<string, Product>>(new Map());
  const hydratedUidRef = useRef<string | null>(null);
  const lastSyncedTsRef = useRef<number>(0);
  const itemsRef = useRef<CartItem[]>(items);
  const couponRef = useRef<Coupon | null>(appliedCoupon);
  const prevUidRef = useRef<string | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    couponRef.current = appliedCoupon;
  }, [appliedCoupon]);

  // Load product catalogue map so compact cloud bag items hydrate with full live details
  useEffect(() => {
    const loadCatalogue = () => {
      getAllProducts()
        .then((list) => {
          const map = new Map<string, Product>();
          list.forEach((p) => map.set(p.id, p));
          catalogueRef.current = map;
          // Refresh any hydrated fallback products with live catalogue records
          setItems((prev) => {
            if (prev.length === 0) return prev;
            let changed = false;
            const next = prev.map((it) => {
              const live = map.get(it.product.id);
              if (live && (!it.product.description || it.product.stock !== live.stock || it.product.price !== live.price)) {
                changed = true;
                return { ...it, product: live, unitPrice: it.unitPrice ?? live.price };
              }
              return it;
            });
            return changed ? next : prev;
          });
        })
        .catch(() => undefined);
    };
    loadCatalogue();
    window.addEventListener('b4p_store_data_changed', loadCatalogue);
    return () => window.removeEventListener('b4p_store_data_changed', loadCatalogue);
  }, []);

  const persistCart = useCallback(
    (nextItems: CartItem[], nextCoupon: Coupon | null, forceCloud = false) => {
      writeStoredCart(uid, nextItems, nextCoupon);
      if (uid && (forceCloud || hydratedUidRef.current === uid)) {
        const ts = Date.now();
        lastSyncedTsRef.current = ts;
        saveUserCartCloud(uid, toStoredCartItems(nextItems), nextCoupon, ts).catch((err) => {
          console.warn('Cloud cart sync failed (kept in local cache):', err);
        });
      }
    },
    [uid]
  );

  // Switch between guest bag and per-user real-time Firestore-synced bag
  useEffect(() => {
    if (!uid) {
      // On sign-out, reset in-memory bag to guest bag (never show previous account's items)
      hydratedUidRef.current = null;
      lastSyncedTsRef.current = 0;
      if (prevUidRef.current) {
        setItems(readStoredItems(GUEST_CART_KEY));
        setAppliedCoupon(readStoredCoupon(GUEST_COUPON_KEY));
        setCouponMessage(null);
      }
      prevUidRef.current = null;
      return;
    }

    const comingFromGuest = prevUidRef.current === null;
    prevUidRef.current = uid;
    hydratedUidRef.current = null;
    lastSyncedTsRef.current = 0;

    // Show this specific user's cached bag immediately while waiting for Firestore snapshot
    const userCachedItems = readStoredItems(getCartKey(uid));
    const userCachedCoupon = readStoredCoupon(getCouponKey(uid));
    setItems(userCachedItems);
    setAppliedCoupon(userCachedCoupon);
    setCouponMessage(null);

    const docRef = doc(db, 'users', uid);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        const data = snap.exists() ? snap.data() : null;
        const hasCloudCart = data && Array.isArray(data.cartItems);
        const cloudItems: CartItem[] = hasCloudCart
          ? hydrateStoredCartItems(data.cartItems as StoredCartItem[], catalogueRef.current)
          : [];
        const cloudCoupon: Coupon | null =
          data && 'appliedCoupon' in data ? ((data.appliedCoupon as Coupon | null) || null) : null;
        const remoteTs = typeof data?.cartUpdatedAt === 'number' ? data.cartUpdatedAt : 0;

        if (hydratedUidRef.current !== uid) {
          // If the user already mutated their bag during initial connection, keep their newer change
          if (lastSyncedTsRef.current > 0 && remoteTs < lastSyncedTsRef.current) {
            hydratedUidRef.current = uid;
            return;
          }
          // First snapshot for this account: merge guest bag ONCE if user added items while signed out
          const guestItems = comingFromGuest ? readStoredItems(GUEST_CART_KEY) : [];
          const guestCoupon = comingFromGuest ? readStoredCoupon(GUEST_COUPON_KEY) : null;

          if (guestItems.length > 0) {
            const merged = mergeCartLists(cloudItems, guestItems);
            const mergedCoupon = cloudCoupon || guestCoupon || null;
            hydratedUidRef.current = uid;
            // Clear guest bag so it never re-merges into another account
            try {
              localStorage.removeItem(GUEST_CART_KEY);
              localStorage.removeItem(GUEST_COUPON_KEY);
            } catch {
              /* ignore */
            }
            const ts = Date.now();
            lastSyncedTsRef.current = ts;
            setItems(merged);
            setAppliedCoupon(mergedCoupon);
            writeStoredCart(uid, merged, mergedCoupon);
            saveUserCartCloud(uid, toStoredCartItems(merged), mergedCoupon, ts).catch(() => undefined);
          } else if (hasCloudCart) {
            // Cloud bag is the single source of truth across all devices (even when empty!)
            hydratedUidRef.current = uid;
            lastSyncedTsRef.current = remoteTs;
            setItems(cloudItems);
            setAppliedCoupon(cloudCoupon);
            writeStoredCart(uid, cloudItems, cloudCoupon);
          } else if (!snap.metadata.fromCache) {
            // First time this user has a cloud profile without cart field: seed from their cached items (if any)
            hydratedUidRef.current = uid;
            const seedItems = userCachedItems;
            const seedCoupon = userCachedCoupon;
            const ts = Date.now();
            lastSyncedTsRef.current = ts;
            setItems(seedItems);
            setAppliedCoupon(seedCoupon);
            writeStoredCart(uid, seedItems, seedCoupon);
            if (seedItems.length > 0 || seedCoupon) {
              saveUserCartCloud(uid, toStoredCartItems(seedItems), seedCoupon, ts).catch(() => undefined);
            }
          }
          return;
        }

        // Subsequent live updates from ANOTHER device
        if (remoteTs > lastSyncedTsRef.current) {
          lastSyncedTsRef.current = remoteTs;
          setItems(cloudItems);
          setAppliedCoupon(cloudCoupon);
          writeStoredCart(uid, cloudItems, cloudCoupon);
        }
      },
      (err) => {
        console.warn('Cart sync listener warning:', err);
        hydratedUidRef.current = uid;
      }
    );

    return () => unsub();
  }, [uid]);

  const addToCart = (
    product: Product,
    quantity: number = 1,
    selectedPotColor?: string,
    selectedSize?: string,
    selectedWeight?: string,
    unitPrice?: number
  ) => {
    const effectivePrice = unitPrice ?? product.price;
    const prev = itemsRef.current;
    const targetKey = `${product.id}_${selectedPotColor || ''}_${selectedSize || ''}_${selectedWeight || ''}`;
    const existingIndex = prev.findIndex((item) => getItemKey(item) === targetKey);
    let next: CartItem[];
    if (existingIndex > -1) {
      next = [...prev];
      const newQty = Math.min(product.stock || 99, next[existingIndex].quantity + quantity);
      next[existingIndex] = {
        ...next[existingIndex],
        quantity: newQty,
        selectedPotColor: selectedPotColor || next[existingIndex].selectedPotColor,
        selectedSize: selectedSize || next[existingIndex].selectedSize,
        selectedWeight: selectedWeight || next[existingIndex].selectedWeight,
        unitPrice: effectivePrice,
      };
    } else {
      next = [
        ...prev,
        {
          product,
          quantity: Math.min(product.stock || 99, quantity),
          selectedPotColor,
          selectedSize,
          selectedWeight,
          unitPrice: effectivePrice,
        },
      ];
    }
    setItems(next);
    persistCart(next, couponRef.current, true);
    setIsCartDrawerOpen(true);
  };

  const removeFromCart = (productId: string, selectedSize?: string, selectedWeight?: string) => {
    const next = itemsRef.current.filter((item) => {
      if (item.product.id !== productId) return true;
      if (selectedSize !== undefined && item.selectedSize !== selectedSize) return true;
      if (selectedWeight !== undefined && item.selectedWeight !== selectedWeight) return true;
      return false;
    });
    setItems(next);
    persistCart(next, couponRef.current, true);
  };

  const updateQuantity = (productId: string, quantity: number, selectedSize?: string, selectedWeight?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize, selectedWeight);
      return;
    }
    const next = itemsRef.current.map((item) => {
      const matchesId = item.product.id === productId;
      const matchesSize = selectedSize === undefined || item.selectedSize === selectedSize;
      const matchesWeight = selectedWeight === undefined || item.selectedWeight === selectedWeight;
      if (matchesId && matchesSize && matchesWeight) {
        const validQty = Math.min(item.product.stock || 99, quantity);
        return { ...item, quantity: validQty };
      }
      return item;
    });
    setItems(next);
    persistCart(next, couponRef.current, true);
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setCouponMessage(null);
    persistCart([], null, true);
  };

  // Calculations
  const itemCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const subtotal = items.reduce((acc, curr) => acc + (curr.unitPrice ?? curr.product.price) * curr.quantity, 0);

  let discount = 0;
  if (appliedCoupon && subtotal > 0) {
    if (appliedCoupon.discountType === 'percentage') {
      discount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
        discount = appliedCoupon.maxDiscount;
      }
    } else {
      discount = appliedCoupon.discountValue;
    }
    discount = Math.min(discount, subtotal);
  }

  const freeDeliveryThreshold = settings.freeDeliveryThreshold || 999;
  const standardDelivery = settings.deliveryCharge !== undefined ? settings.deliveryCharge : 99;
  const shippingCharge = subtotal >= freeDeliveryThreshold || items.length === 0 ? 0 : standardDelivery;

  const taxableAmount = Math.max(0, subtotal - discount);
  const taxRate = settings.taxRatePercentage ?? 2;
  // No GST on live plants: tax only the non-plant items, after their share of the discount.
  const nonPlantSubtotal = items.reduce(
    (acc, curr) => (isPlantCategory(curr.product.category) ? acc : acc + (curr.unitPrice ?? curr.product.price) * curr.quantity),
    0
  );
  const nonPlantTaxable = subtotal > 0 ? nonPlantSubtotal * (taxableAmount / subtotal) : 0;
  const tax = Math.round((nonPlantTaxable * taxRate) / 100);
  const total = Math.max(0, taxableAmount + shippingCharge + tax);

  const applyCouponCode = async (code: string): Promise<{ success: boolean; message: string }> => {
    if (!code || !code.trim()) {
      return { success: false, message: 'Please enter a coupon code' };
    }
    const result = await validateCoupon(code, subtotal);
    if (result.valid && result.coupon) {
      setAppliedCoupon(result.coupon);
      setCouponMessage(result.message);
      persistCart(itemsRef.current, result.coupon, true);
      return { success: true, message: result.message };
    } else {
      setCouponMessage(result.message);
      return { success: false, message: result.message };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponMessage(null);
    persistCart(itemsRef.current, null, true);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discount,
        shippingCharge,
        tax,
        total,
        appliedCoupon,
        couponMessage,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCouponCode,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
