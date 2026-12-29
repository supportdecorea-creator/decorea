import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, withTimeout } from '../config/firebase';
import { UserProfile, Address, StoredCartItem, Coupon, UserPreferences } from '../types';

const USERS_COLLECTION = 'users';
const ADMINS_COLLECTION = 'admins';
const USER_PROFILE_CACHE_PREFIX = 'decorea_user_profile_';
const LEGACY_PROFILE_CACHE_PREFIX = 'b4p_user_profile_';

const stripUndefined = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export function getCachedUserProfile(uid: string): UserProfile | null {
  try {
    const local =
      localStorage.getItem(`${USER_PROFILE_CACHE_PREFIX}${uid}`) ||
      localStorage.getItem(`${LEGACY_PROFILE_CACHE_PREFIX}${uid}`);
    if (local) return JSON.parse(local) as UserProfile;
  } catch {
    /* ignore */
  }
  return null;
}

export function setCachedUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(`${USER_PROFILE_CACHE_PREFIX}${profile.uid}`, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
}

export function clearCachedUserProfile(uid: string): void {
  try {
    localStorage.removeItem(`${USER_PROFILE_CACHE_PREFIX}${uid}`);
    localStorage.removeItem(`${LEGACY_PROFILE_CACHE_PREFIX}${uid}`);
  } catch {
    /* ignore */
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    const snap = await withTimeout(getDoc(docRef), 8000);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      const merged: UserProfile = {
        ...data,
        uid,
        addresses: Array.isArray(data.addresses) ? data.addresses : [],
      };
      setCachedUserProfile(merged);
      return merged;
    }
    return null;
  } catch (err) {
    console.warn('Firestore profile read delayed, using local cache:', err);
    return getCachedUserProfile(uid);
  }
}

export interface ProfileSnapshotResult {
  profile: UserProfile | null;
  exists: boolean;
  fromCache: boolean;
}

/** Real-time listener for users/{uid} so profile, addresses & preferences stay identical across all devices. */
export function subscribeToUserProfile(
  uid: string,
  onData: (result: ProfileSnapshotResult) => void,
  onError?: (err: unknown) => void
): () => void {
  const docRef = doc(db, USERS_COLLECTION, uid);
  return onSnapshot(
    docRef,
    { includeMetadataChanges: false },
    (snap) => {
      const fromCache = snap.metadata.fromCache;
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        const normalized: UserProfile = {
          ...data,
          uid,
          addresses: Array.isArray(data.addresses) ? data.addresses : [],
        };
        setCachedUserProfile(normalized);
        onData({
          profile: normalized,
          exists: true,
          fromCache,
        });
      } else {
        onData({
          profile: null,
          exists: false,
          fromCache,
        });
      }
    },
    (err) => {
      console.warn('Firestore profile subscription error:', err);
      onError?.(err);
    }
  );
}

/** An admin is someone with a document admins/{uid} in the database (created by the owner in the Firebase console). */
export async function checkIsAdmin(uid: string): Promise<boolean> {
  try {
    const adminDoc = await withTimeout(getDoc(doc(db, ADMINS_COLLECTION, uid)), 5000);
    return adminDoc.exists();
  } catch {
    return false;
  }
}

/** Writes profile fields only (never wipes cartItems/appliedCoupon/cartUpdatedAt on merge). */
export async function saveUserProfile(profile: UserProfile, isCreate = false): Promise<void> {
  const now = Date.now();
  const payload: Partial<UserProfile> = {
    uid: profile.uid,
    email: (profile.email || '').trim().toLowerCase(),
    displayName: profile.displayName || 'DeCorea Member',
    phone: profile.phone ?? '',
    addresses: Array.isArray(profile.addresses) ? profile.addresses : [],
    preferences: profile.preferences,
    createdAt: profile.createdAt || now,
    updatedAt: now,
  };
  // Only set role: 'customer' on creation (preserves existing role on updates & respects firestore.rules)
  if (isCreate || profile.role !== 'admin') {
    payload.role = profile.role === 'admin' ? 'admin' : 'customer';
  }

  const cachedMerged: UserProfile = {
    ...(getCachedUserProfile(profile.uid) || profile),
    ...payload,
    uid: profile.uid,
    email: payload.email || profile.email,
    displayName: payload.displayName || profile.displayName,
    role: payload.role || profile.role || 'customer',
    addresses: payload.addresses || [],
    createdAt: payload.createdAt || now,
    updatedAt: now,
  };
  setCachedUserProfile(cachedMerged);

  const docRef = doc(db, USERS_COLLECTION, profile.uid);
  await withTimeout(setDoc(docRef, stripUndefined(payload), { merge: true }), 8000);
}

/** Saves only the customer's notification preferences on users/{uid}. */
export async function saveUserPreferences(uid: string, preferences: UserPreferences): Promise<void> {
  const cached = getCachedUserProfile(uid);
  if (cached) {
    setCachedUserProfile({ ...cached, preferences: { ...(cached.preferences || {}), ...preferences }, updatedAt: Date.now() });
  }
  const docRef = doc(db, USERS_COLLECTION, uid);
  await withTimeout(
    setDoc(
      docRef,
      stripUndefined({
        uid,
        preferences,
        updatedAt: Date.now(),
      }),
      { merge: true }
    ),
    8000
  );
}

/** Saves compact cart items + applied coupon to users/{uid} for real-time cross-device bag sync. */
export async function saveUserCartCloud(
  uid: string,
  cartItems: StoredCartItem[],
  appliedCoupon: Coupon | null,
  cartUpdatedAt: number
): Promise<void> {
  const docRef = doc(db, USERS_COLLECTION, uid);
  await withTimeout(
    setDoc(
      docRef,
      stripUndefined({
        uid,
        cartItems,
        appliedCoupon: appliedCoupon || null,
        cartUpdatedAt,
      }),
      { merge: true }
    ),
    8000
  );
}

const normalizeAddrKey = (a: Address) =>
  `${(a.street || '').trim().toLowerCase()}|${(a.city || '').trim().toLowerCase()}|${(a.pincode || '').replace(/\D/g, '')}`;

export async function saveUserAddress(
  uid: string,
  address: Address,
  currentProfile?: UserProfile | null
): Promise<Address[]> {
  const profile = currentProfile || (await getUserProfile(uid));
  const addresses: Address[] = profile?.addresses ? [...profile.addresses] : [];

  let existingIndex = -1;
  if (address.id) {
    existingIndex = addresses.findIndex((a) => a.id === address.id);
  }
  if (existingIndex === -1) {
    const key = normalizeAddrKey(address);
    existingIndex = addresses.findIndex((a) => normalizeAddrKey(a) === key);
  }

  const assignedId =
    address.id || (existingIndex !== -1 ? addresses[existingIndex].id : `addr-${Date.now()}`);
  const finalAddress: Address = {
    ...address,
    email: (address.email || profile?.email || '').trim().toLowerCase(),
    id: assignedId,
  };

  if (existingIndex !== -1) {
    addresses[existingIndex] = { ...addresses[existingIndex], ...finalAddress };
  } else {
    if (addresses.length === 0) {
      finalAddress.isDefault = true;
    }
    addresses.push(finalAddress);
  }

  if (finalAddress.isDefault) {
    addresses.forEach((a) => {
      a.isDefault = a.id === finalAddress.id;
    });
  }

  const updatedProfile: UserProfile = profile
    ? { ...profile, addresses, updatedAt: Date.now() }
    : {
        uid,
        email: (address.email || '').trim().toLowerCase(),
        displayName: address.fullName || 'DeCorea Member',
        phone: address.phone || '',
        role: 'customer',
        addresses,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

  // Persist locally right away, then sync to Firestore (throws if cloud write fails so UI can inform user)
  await saveUserProfile(updatedProfile, !profile);
  return addresses;
}

export async function deleteUserAddress(
  uid: string,
  addressId: string,
  currentProfile?: UserProfile | null
): Promise<Address[]> {
  const profile = currentProfile || (await getUserProfile(uid));
  let addresses = (profile?.addresses || []).filter((a) => a.id !== addressId);
  if (addresses.length > 0 && !addresses.some((a) => a.isDefault)) {
    addresses = addresses.map((a, idx) => ({ ...a, isDefault: idx === 0 }));
  }
  if (profile) {
    await saveUserProfile({ ...profile, addresses, updatedAt: Date.now() });
  }
  return addresses;
}

export async function setDefaultUserAddress(
  uid: string,
  addressId: string,
  currentProfile?: UserProfile | null
): Promise<Address[]> {
  const profile = currentProfile || (await getUserProfile(uid));
  const addresses = (profile?.addresses || []).map((a) => ({
    ...a,
    isDefault: a.id === addressId,
  }));
  if (profile) {
    await saveUserProfile({ ...profile, addresses, updatedAt: Date.now() });
  }
  return addresses;
}

