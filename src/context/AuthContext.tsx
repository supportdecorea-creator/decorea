import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import {
  getCachedUserProfile,
  saveUserProfile,
  saveUserPreferences,
  saveUserAddress,
  deleteUserAddress,
  setDefaultUserAddress,
  subscribeToUserProfile,
  checkIsAdmin,
} from '../services/authService';
import { UserProfile, Address, UserPreferences } from '../types';
import { SignOutConfirmModal } from '../components/common/SignOutConfirmModal';

const friendlyAuthError = (err: any): string => {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please try again.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please register first.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Redirecting to Google Sign-In...';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console (Authentication → Sign-in method).';
    case 'auth/unauthorized-domain':
      return `Domain "${typeof window !== 'undefined' ? window.location.hostname : 'this domain'}" is not authorized yet in Firebase Console (Authentication → Settings → Authorized domains).`;
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase. Please check your internet connection.';
    default:
      return err?.message || 'Unable to complete request. Please try again.';
  }
};

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  syncError: string | null;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot' | 'admin';
  openAuthModal: (tab?: 'login' | 'register' | 'forgot' | 'admin') => void;
  closeAuthModal: () => void;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string, phone?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isSignOutModalOpen: boolean;
  promptSignOut: () => void;
  confirmSignOut: () => Promise<void>;
  cancelSignOut: () => void;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  saveAddress: (address: Address) => Promise<Address[]>;
  removeAddress: (addressIdOrIndex: string | number) => Promise<Address[]>;
  setDefaultAddress: (addressId: string) => Promise<Address[]>;
  updateProfileDetails: (name: string, phone?: string) => Promise<void>;
  updatePreferences: (preferences: UserPreferences) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'forgot' | 'admin'>('login');
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const profileRef = useRef<UserProfile | null>(null);
  const profileUnsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const buildInstantProfile = (fbUser: FirebaseUser): UserProfile => {
    const cached = getCachedUserProfile(fbUser.uid);
    if (cached && cached.uid === fbUser.uid) {
      return {
        ...cached,
        email: (fbUser.email || cached.email || '').trim().toLowerCase(),
        displayName: cached.displayName || fbUser.displayName || fbUser.email?.split('@')[0] || 'DeCorea Member',
        addresses: Array.isArray(cached.addresses) ? cached.addresses : [],
      };
    }
    return {
      uid: fbUser.uid,
      email: (fbUser.email || '').trim().toLowerCase(),
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'DeCorea Member',
      phone: fbUser.phoneNumber || '',
      role: 'customer',
      addresses: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  };

  const stopProfileListener = () => {
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }
  };

  /** Subscribes live to users/{uid} so profile, addresses & preferences stay identical across all devices. */
  const startProfileSync = (fbUser: FirebaseUser) => {
    stopProfileListener();
    const seeded = buildInstantProfile(fbUser);
    let seededOnce = false;

    profileUnsubRef.current = subscribeToUserProfile(
      fbUser.uid,
      ({ profile: remote, exists, fromCache }) => {
        if (!fromCache) setSyncError(null);
        if (exists && remote) {
          // Firestore is the single source of truth across desktop, tablet & phone
          const normalized: UserProfile = {
            ...remote,
            uid: fbUser.uid,
            email: (remote.email || fbUser.email || '').trim().toLowerCase(),
            displayName: remote.displayName || fbUser.displayName || fbUser.email?.split('@')[0] || 'DeCorea Member',
            addresses: Array.isArray(remote.addresses) ? remote.addresses : [],
          };
          setProfile(normalized);
          window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
        } else if (!fromCache && !seededOnce) {
          // Brand new user or first cloud sync — create users/{uid} doc once
          seededOnce = true;
          saveUserProfile(seeded, true).catch((err) => {
            console.warn('Initial cloud profile creation failed:', err);
            setSyncError('Cloud sync is currently unavailable. Please enable Cloud Firestore for this store to sync details across devices.');
          });
        }
      },
      (err: any) => {
        const code = err?.code || '';
        const msg = String(err?.message || '');
        if (code === 'permission-denied' || msg.includes('PERMISSION_DENIED') || msg.includes('disabled')) {
          setSyncError('Cloud account sync is paused because the database service is disabled or blocked. Data shown below is stored only on this device.');
        }
      }
    );

    checkIsAdmin(fbUser.uid)
      .then((adminFlag) => setIsAdmin(adminFlag))
      .catch(() => setIsAdmin(false));
  };

  useEffect(() => {
    // Handle returning users after Google signInWithRedirect fallback
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setUser(result.user);
          setProfile(buildInstantProfile(result.user));
          setIsAuthModalOpen(false);
          startProfileSync(result.user);
        }
      })
      .catch((err) => {
        console.warn('Redirect sign-in check:', err?.code || err?.message);
      });

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        setProfile(buildInstantProfile(fbUser));
        setLoading(false);
        startProfileSync(fbUser);
      } else {
        stopProfileListener();
        setProfile(null);
        setIsAdmin(false);
        setSyncError(null);
        setLoading(false);
      }
    });
    return () => {
      stopProfileListener();
      unsub();
    };
  }, []);

  const openAuthModal = (tab: 'login' | 'register' | 'forgot' | 'admin' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  const login = async (email: string, pass: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      setUser(cred.user);
      setProfile(buildInstantProfile(cred.user));
      closeAuthModal();
      startProfileSync(cred.user);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const register = async (email: string, pass: string, name: string, phone?: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        email: (cred.user.email || email.trim()).toLowerCase(),
        displayName: name.trim(),
        phone: phone?.trim() || '',
        role: 'customer',
        addresses: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      // Set UI & close immediately — persist profile/displayName/verification right away
      setUser(cred.user);
      setProfile(newProfile);
      closeAuthModal();
      if (name.trim()) {
        updateProfile(cred.user, { displayName: name.trim() }).catch(() => undefined);
      }
      saveUserProfile(newProfile, true).catch(() => undefined);
      sendEmailVerification(cred.user).catch(() => undefined);
      startProfileSync(cred.user);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      setProfile(buildInstantProfile(cred.user));
      closeAuthModal();
      startProfileSync(cred.user);
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      throw new Error(friendlyAuthError(err));
    }
  };

  const logout = async () => {
    stopProfileListener();
    await fbSignOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setSyncError(null);
  };

  const promptSignOut = () => setIsSignOutModalOpen(true);
  const cancelSignOut = () => setIsSignOutModalOpen(false);
  const confirmSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
    } finally {
      setIsSigningOut(false);
      setIsSignOutModalOpen(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const resendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const saveAddress = async (address: Address): Promise<Address[]> => {
    if (!user) return [address];
    const current = profileRef.current || buildInstantProfile(user);
    const updated = await saveUserAddress(user.uid, address, current);
    setProfile((prev) => (prev ? { ...prev, addresses: updated, updatedAt: Date.now() } : { ...current, addresses: updated }));
    window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
    return updated;
  };

  const removeAddress = async (addressIdOrIndex: string | number): Promise<Address[]> => {
    if (!user) return [];
    const current = profileRef.current || buildInstantProfile(user);
    const targetId =
      typeof addressIdOrIndex === 'number'
        ? current.addresses?.[addressIdOrIndex]?.id || ''
        : addressIdOrIndex;
    const updated = targetId
      ? await deleteUserAddress(user.uid, targetId, current)
      : current.addresses || [];
    setProfile((prev) => (prev ? { ...prev, addresses: updated, updatedAt: Date.now() } : prev));
    window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
    return updated;
  };

  const setDefaultAddress = async (addressId: string): Promise<Address[]> => {
    if (!user) return [];
    const current = profileRef.current || buildInstantProfile(user);
    const updated = await setDefaultUserAddress(user.uid, addressId, current);
    setProfile((prev) => (prev ? { ...prev, addresses: updated, updatedAt: Date.now() } : prev));
    window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
    return updated;
  };

  const updateProfileDetails = async (name: string, phone?: string) => {
    if (!user) return;
    if (name.trim()) {
      await updateProfile(user, { displayName: name.trim() });
    }
    const base: UserProfile = profileRef.current || buildInstantProfile(user);
    const updated: UserProfile = {
      ...base,
      displayName: name.trim(),
      phone: phone !== undefined ? phone.trim() : base.phone,
      updatedAt: Date.now(),
    };
    setProfile(updated);
    await saveUserProfile(updated);
  };

  const updatePreferences = async (preferences: UserPreferences) => {
    if (!user) return;
    const base: UserProfile = profileRef.current || buildInstantProfile(user);
    const mergedPrefs: UserPreferences = { ...(base.preferences || {}), ...preferences };
    setProfile({ ...base, preferences: mergedPrefs, updatedAt: Date.now() });
    await saveUserPreferences(user.uid, mergedPrefs);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        syncError,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        loginWithGoogle,
        logout,
        isSignOutModalOpen,
        promptSignOut,
        confirmSignOut,
        cancelSignOut,
        resetPassword,
        resendVerification,
        saveAddress,
        removeAddress,
        setDefaultAddress,
        updateProfileDetails,
        updatePreferences,
      }}
    >
      {children}
      <SignOutConfirmModal
        isOpen={isSignOutModalOpen}
        onClose={cancelSignOut}
        onConfirm={confirmSignOut}
        userEmail={user?.email || profile?.email}
        userName={profile?.displayName || user?.displayName}
        isSigningOut={isSigningOut}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
