import React, { createContext, useContext, useState, useEffect } from 'react';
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
  getUserProfile,
  getCachedUserProfile,
  saveUserProfile,
  saveUserAddress,
  deleteUserAddress,
  setDefaultUserAddress,
  checkIsAdmin,
} from '../services/authService';
import { UserProfile, Address } from '../types';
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'forgot' | 'admin'>('login');
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const buildInstantProfile = (fbUser: FirebaseUser): UserProfile => {
    const cached = getCachedUserProfile(fbUser.uid);
    if (cached) return cached;
    return {
      uid: fbUser.uid,
      email: fbUser.email || '',
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'DeCorea Member',
      phone: fbUser.phoneNumber || '',
      role: 'customer',
      addresses: [],
      createdAt: Date.now(),
    };
  };

  /** Syncs profile & admin flag from Firestore in the background — NEVER blocks login or page load. */
  const syncUserProfileInBackground = async (fbUser: FirebaseUser) => {
    try {
      let existing = await getUserProfile(fbUser.uid);
      if (!existing) {
        existing = buildInstantProfile(fbUser);
        saveUserProfile(existing).catch(() => undefined);
      }
      setProfile(existing);
      const adminFlag = await checkIsAdmin(fbUser.uid);
      setIsAdmin(adminFlag);
    } catch {
      /* keep instant profile */
    }
  };

  useEffect(() => {
    // Handle returning users after Google signInWithRedirect fallback
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setUser(result.user);
          setProfile(buildInstantProfile(result.user));
          setIsAuthModalOpen(false);
          syncUserProfileInBackground(result.user);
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
        syncUserProfileInBackground(fbUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setLoading(false);
      }
    });
    return () => unsub();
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
      syncUserProfileInBackground(cred.user);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const register = async (email: string, pass: string, name: string, phone?: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        email: cred.user.email || email.trim(),
        displayName: name.trim(),
        phone: phone?.trim() || '',
        role: 'customer',
        addresses: [],
        createdAt: Date.now(),
      };
      // Set UI & close immediately — persist profile/displayName/verification in background
      setUser(cred.user);
      setProfile(newProfile);
      closeAuthModal();
      if (name.trim()) {
        updateProfile(cred.user, { displayName: name.trim() }).catch(() => undefined);
      }
      saveUserProfile(newProfile).catch(() => undefined);
      sendEmailVerification(cred.user).catch(() => undefined);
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
      syncUserProfileInBackground(cred.user);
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
    await fbSignOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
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
    const updated = await saveUserAddress(user.uid, address);
    setProfile((prev) => (prev ? { ...prev, addresses: updated } : prev));
    window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
    return updated;
  };

  const removeAddress = async (addressIdOrIndex: string | number): Promise<Address[]> => {
    if (!user || !profile) return [];
    const targetId =
      typeof addressIdOrIndex === 'number'
        ? profile.addresses?.[addressIdOrIndex]?.id || ''
        : addressIdOrIndex;
    const updated = targetId ? await deleteUserAddress(user.uid, targetId) : profile.addresses || [];
    setProfile((prev) => (prev ? { ...prev, addresses: updated } : prev));
    window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
    return updated;
  };

  const setDefaultAddress = async (addressId: string): Promise<Address[]> => {
    if (!user) return [];
    const updated = await setDefaultUserAddress(user.uid, addressId);
    setProfile((prev) => (prev ? { ...prev, addresses: updated } : prev));
    window.dispatchEvent(new CustomEvent('b4p_user_addresses_changed'));
    return updated;
  };

  const updateProfileDetails = async (name: string, phone?: string) => {
    if (!user) return;
    if (name.trim()) {
      await updateProfile(user, { displayName: name.trim() });
    }
    const base: UserProfile = profile || {
      uid: user.uid,
      email: user.email || '',
      displayName: name.trim(),
      phone: phone?.trim() || '',
      role: 'customer',
      addresses: [],
      createdAt: Date.now(),
    };
    const updated: UserProfile = {
      ...base,
      displayName: name.trim(),
      phone: phone !== undefined ? phone.trim() : base.phone,
    };
    await saveUserProfile(updated);
    setProfile(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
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
