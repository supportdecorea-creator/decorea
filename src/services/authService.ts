import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  signInWithPopup,
  sendPasswordResetEmail,
  User
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, withTimeout } from '../config/firebase';
import { UserProfile, Address } from '../types';

const USERS_COLLECTION = 'users';
const ADMINS_COLLECTION = 'admins';

export function getCachedUserProfile(uid: string): UserProfile | null {
  try {
    const local = localStorage.getItem(`b4p_user_profile_${uid}`);
    if (local) return JSON.parse(local) as UserProfile;
  } catch {
    /* ignore */
  }
  return null;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    const snap = await withTimeout(getDoc(docRef), 2500);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      try {
        localStorage.setItem(`b4p_user_profile_${uid}`, JSON.stringify(data));
      } catch {}
      return data;
    }
  } catch (err) {
    console.warn('Firestore profile read timed out/skipped, using local cache:', err);
  }

  return getCachedUserProfile(uid);
}

/** An admin is someone with a document admins/{uid} in the database (created by the owner in the Firebase console). */
export async function checkIsAdmin(uid: string): Promise<boolean> {
  try {
    const adminDoc = await withTimeout(getDoc(doc(db, ADMINS_COLLECTION, uid)), 2500);
    return adminDoc.exists();
  } catch {
    return false;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  // Always update local storage first for instantaneous availability
  try {
    localStorage.setItem(`b4p_user_profile_${profile.uid}`, JSON.stringify(profile));
  } catch {}

  try {
    const docRef = doc(db, USERS_COLLECTION, profile.uid);
    await withTimeout(setDoc(docRef, profile, { merge: true }), 2500);
  } catch (err) {
    console.warn('Firestore profile write skipped (saved locally):', err);
  }
}

export async function saveUserAddress(uid: string, address: Address): Promise<Address[]> {
  let profile = await getUserProfile(uid);
  const addresses: Address[] = profile?.addresses ? [...profile.addresses] : [];

  // Match existing address by ID or exact content (street, city, pincode)
  let existingIndex = -1;
  if (address.id) {
    existingIndex = addresses.findIndex((a) => a.id === address.id);
  } else {
    existingIndex = addresses.findIndex(
      (a) =>
        a.street.trim().toLowerCase() === address.street.trim().toLowerCase() &&
        a.city.trim().toLowerCase() === address.city.trim().toLowerCase() &&
        a.pincode.replace(/\D/g, '') === address.pincode.replace(/\D/g, '')
    );
  }

  const assignedId = address.id || (existingIndex !== -1 ? addresses[existingIndex].id : `addr-${Date.now()}`);
  const finalAddress: Address = {
    ...address,
    id: assignedId,
  };

  if (existingIndex !== -1) {
    addresses[existingIndex] = { ...addresses[existingIndex], ...finalAddress };
  } else {
    // If it's the first address, make it default automatically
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
    ? { ...profile, addresses }
    : {
        uid,
        email: address.email || '',
        displayName: address.fullName || 'Valued Customer',
        phone: address.phone || '',
        role: 'customer',
        addresses,
        createdAt: Date.now(),
      };

  await saveUserProfile(updatedProfile);
  return addresses;
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<Address[]> {
  const profile = await getUserProfile(uid);
  const addresses = (profile?.addresses || []).filter((a) => a.id !== addressId);
  if (profile) {
    await saveUserProfile({ ...profile, addresses });
  }
  return addresses;
}

export async function setDefaultUserAddress(uid: string, addressId: string): Promise<Address[]> {
  const profile = await getUserProfile(uid);
  const addresses = (profile?.addresses || []).map((a) => ({
    ...a,
    isDefault: a.id === addressId,
  }));
  if (profile) {
    await saveUserProfile({ ...profile, addresses });
  }
  return addresses;
}

