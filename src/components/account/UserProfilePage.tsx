import React, { useState, useEffect } from 'react';
import { lookupPincode } from '../../utils/pincode';
import {
  User,
  Heart,
  MapPin,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Bell,
  Key,
  X,
  Sparkles,
  ArrowRight,
  Truck,
  PackageOpen,
  ShoppingBag,
} from '../common/Icons';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { Address, Product, Order } from '../../types';
import { getCustomerOrders, subscribeToCustomerOrders } from '../../services/orderService';
import { getProducts } from '../../services/productService';
import { ProductCard } from '../common/ProductCard';
import { OrderTrackingPage } from '../order/OrderTrackingPage';
import { CancelOrderModal, canCancelOrder } from '../order/CancelOrderModal';
import { isOrderCancelled } from '../order/CancelledOrderCard';

interface UserProfilePageProps {
  navigate: (path: string) => void;
  onQuickView: (product: Product) => void;
  initialTab?: 'profile' | 'track-order' | 'addresses' | 'wishlist' | 'settings';
}

export const UserProfilePage: React.FC<UserProfilePageProps> = ({ navigate, onQuickView, initialTab }) => {
  const {
    user,
    profile,
    loading: authLoading,
    syncError,
    promptSignOut,
    saveAddress,
    removeAddress,
    setDefaultAddress,
    updateProfileDetails,
    updatePreferences,
    resetPassword,
    openAuthModal,
  } = useAuth();
  const { wishlistIds } = useWishlist();

  const getInitialTab = (): 'profile' | 'track-order' | 'addresses' | 'wishlist' | 'settings' => {
    if (initialTab) return initialTab;
    const searchParams = new URLSearchParams(window.location.search);
    const tabParam = searchParams.get('tab');
    if (tabParam === 'track-order' || tabParam === 'track' || tabParam === 'orders') return 'track-order';
    if (tabParam === 'addresses') return 'addresses';
    if (tabParam === 'wishlist') return 'wishlist';
    if (tabParam === 'settings') return 'settings';
    return 'profile';
  };

  const [activeTab, setActiveTab] = useState<'profile' | 'track-order' | 'addresses' | 'wishlist' | 'settings'>(getInitialTab);
  const [ordersCount, setOrdersCount] = useState(0);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [selectedOrderToTrack, setSelectedOrderToTrack] = useState<string>('');
  const [orderGroupFilter, setOrderGroupFilter] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');
  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync tab when URL initialTab prop changes (e.g. clicking /orders vs /profile)
  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  // Edit Profile Form State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(profile?.displayName || user?.displayName || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwordResetSent, setPasswordResetSent] = useState(false);

  // Address Form State (Add / Edit)
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrForm, setAddrForm] = useState<Address>({
    fullName: '',
    phone: '',
    email: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [pinStatus, setPinStatus] = useState<'idle' | 'loading' | 'done' | 'fail'>('idle');

  // Preferences Toggles (synced per-user in Firestore + instant local fallback)
  const [whatsappAlerts, setWhatsappAlerts] = useState<boolean>(() => {
    try { return localStorage.getItem('decorea_pref_whatsapp') !== '0'; } catch { return true; }
  });
  const [designUpdates, setDesignUpdates] = useState<boolean>(() => {
    try { return localStorage.getItem('decorea_pref_updates') !== '0'; } catch { return true; }
  });

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName || user?.displayName || '');
      setEditPhone(profile.phone || '');
      if (profile.preferences) {
        if (typeof profile.preferences.whatsappAlerts === 'boolean') {
          setWhatsappAlerts(profile.preferences.whatsappAlerts);
        }
        if (typeof profile.preferences.designUpdates === 'boolean') {
          setDesignUpdates(profile.preferences.designUpdates);
        }
      }
    }
  }, [profile, user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    const uid = user?.uid || profile?.uid || '';
    const email = (user?.email || profile?.email || '').trim().toLowerCase();
    if (!uid && !email) {
      setCustomerOrders([]);
      setOrdersCount(0);
      setSelectedOrderToTrack('');
      return;
    }

    const unsub = subscribeToCustomerOrders(uid, email || undefined, (mine) => {
      setCustomerOrders(mine);
      setOrdersCount(mine.length);
    });

    return () => unsub();
  }, [user?.uid, user?.email, profile?.uid, profile?.email]);

  useEffect(() => {
    if (wishlistIds.length > 0) {
      getProducts().then((all) => {
        setWishlistProducts(all.filter((p) => wishlistIds.includes(p.id)));
      });
    } else {
      setWishlistProducts([]);
    }
  }, [wishlistIds]);

  const profileBgStyle: React.CSSProperties = {
    backgroundColor: '#FAF0E2',
    backgroundImage: "url('/profile-bg.jpg')",
    backgroundRepeat: 'repeat',
    backgroundSize: '640px auto',
  };

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center" style={profileBgStyle}>
        <span className="w-7 h-7 rounded-full border border-[#0D1B2A]/20 border-t-[#0D1B2A] animate-spin" />
      </div>
    );
  }

  // Signed-out states
  if (!user && !profile) {
    if (activeTab === 'track-order') {
      return (
        <div className="min-h-screen py-10 sm:py-14 font-sans text-[#0D1B2A]" style={profileBgStyle}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FDF7EE] p-5 rounded-3xl border border-[#DFD1BC] shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F2E5D2] text-[#9C6823] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-serif font-semibold text-lg text-[#0D1B2A]">Guest Order Tracking</h1>
                  <p className="text-xs text-[#6C6052]">Track any shipment using your Order ID or phone number</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-5 py-2.5 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold transition-colors self-start sm:self-auto cursor-pointer"
              >
                Sign In to Account &rarr;
              </button>
            </div>

            <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-5 sm:p-8 shadow-[0_14px_32px_-26px_rgba(13,27,42,0.2)]">
              <OrderTrackingPage embedded={true} />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4 py-20" style={profileBgStyle}>
        <div className="max-w-lg w-full bg-[#FDF7EE] border border-[#DFD1BC] rounded-3xl p-8 sm:p-10 text-center shadow-[0_20px_50px_-28px_rgba(13,27,42,0.22)]">
          <div className="w-16 h-16 rounded-full bg-[#F2E5D2] border border-[#DFD1BC] text-[#9C6823] flex items-center justify-center mx-auto mb-5">
            <User className="w-7 h-7" />
          </div>
          <h2 className="font-serif font-semibold text-3xl text-[#0D1B2A]">Sign in to your Profile</h2>
          <p className="text-xs sm:text-sm text-[#6C6052] mt-2 max-w-md mx-auto leading-relaxed">
            Access your DeCorea orders, live delivery tracking, saved shipping addresses, wishlist, and account preferences.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full sm:w-auto px-7 py-3 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold tracking-[0.06em] shadow-sm transition-colors cursor-pointer"
            >
              Sign In / Register &rarr;
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('track-order')}
              className="w-full sm:w-auto px-6 py-3 bg-[#FAF0E2] border border-[#DFD1BC] text-[#0D1B2A] hover:border-[#9C6823] rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4 text-[#9C6823]" />
              Track an Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setSavingProfile(true);
    try {
      await updateProfileDetails(editName.trim(), editPhone.trim());
      setIsEditingProfile(false);
      showToast('Profile details updated successfully!');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle Reset Password Request
  const handleRequestPasswordReset = async () => {
    const email = user?.email || profile?.email;
    if (email) {
      try {
        await resetPassword(email);
        setPasswordResetSent(true);
        showToast(`Password reset instructions prepared for ${email}`);
      } catch (err: any) {
        showToast(err?.message || 'Error sending password reset email');
      }
    }
  };

  // Handle Save Address
  const handleSaveAddressForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrForm.fullName || !addrForm.phone || !addrForm.street || !addrForm.city || !addrForm.state || !addrForm.pincode) {
      showToast('Please fill in all required address fields.');
      return;
    }

    const payload: Address = {
      ...addrForm,
      email: addrForm.email || user?.email || profile?.email || '',
      id: editingAddressId || `addr-${Date.now()}`,
    };

    try {
      await saveAddress(payload);
    } catch {
      showToast('Could not save the address — please try again.');
      return;
    }
    setPinStatus('idle');
    setShowAddressForm(false);
    setEditingAddressId(null);
    setAddrForm({
      fullName: '',
      phone: '',
      email: '',
      street: '',
      landmark: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false,
    });
    showToast(editingAddressId ? 'Address updated successfully!' : 'New shipping address added!');
  };

  const handleStartEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id || null);
    setAddrForm({ ...addr });
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (addrId: string | undefined, idx: number) => {
    await removeAddress(addrId || idx);
    showToast('Address removed');
  };

  const handleMakeDefaultAddress = async (addrId: string | undefined) => {
    if (addrId) {
      await setDefaultAddress(addrId);
      showToast('Default delivery address updated!');
    }
  };

  const defaultAddr = profile?.addresses?.find((a) => a.isDefault) || profile?.addresses?.[0];
  const displayName = profile?.displayName || user?.displayName || 'DeCorea Member';
  const displayEmail = user?.email || profile?.email || '';

  return (
    <div className="min-h-screen py-8 sm:py-12 font-sans text-[#0D1B2A]" style={profileBgStyle}>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:right-6 lg:translate-x-0 z-50 bg-[#0D1B2A] text-[#FAF0E2] px-5 py-3 rounded-full shadow-2xl border border-[#9C6823]/40 flex items-center gap-3 animate-fadeIn text-xs font-medium">
          <i className="fa-solid fa-circle-check text-[#E5CAA0] text-sm" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8">
          <p className="text-xs text-[#6C6052]">
            <button type="button" onClick={() => navigate('/')} className="hover:text-[#0D1B2A] cursor-pointer">Home</button>
            {' / '}
            <span className="text-[#0D1B2A] font-semibold">My Account</span>
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D1B2A]">My Account</h1>
          {syncError && (
            <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
              <i className="fa-solid fa-triangle-exclamation mt-0.5 text-amber-600" aria-hidden="true" />
              <span>{syncError}</span>
            </div>
          )}
        </div>

        {/* Modal: Edit Profile Info */}
        {isEditingProfile && (
          <div className="fixed inset-0 z-50 bg-[#0D1B2A]/65 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setIsEditingProfile(false)}>
            <div className="bg-[#FAF0E2] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#DFD1BC] shadow-2xl animate-fadeIn" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between pb-4 border-b border-[#DFD1BC]">
                <h3 className="font-serif font-semibold text-xl text-[#0D1B2A] flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-[#9C6823]" />
                  Edit Profile Details
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="p-1.5 text-[#6C6052] hover:text-[#0D1B2A] rounded-full hover:bg-[#F2E5D2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-[#5C5145] uppercase tracking-[0.16em] mb-1.5">
                    Full Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FDF7EE] rounded-xl text-sm text-[#0D1B2A] focus:border-[#9C6823] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-[#5C5145] uppercase tracking-[0.16em] mb-1.5">
                    Mobile Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FDF7EE] rounded-xl text-sm text-[#0D1B2A] focus:border-[#9C6823] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-[#8E8170] uppercase tracking-[0.16em] mb-1.5">
                    Email Address (Read-only)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={displayEmail}
                    className="w-full px-3.5 py-2.5 bg-[#EDE0CC]/60 border border-[#DFD1BC] text-[#6C6052] rounded-xl text-xs cursor-not-allowed"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2.5 border border-[#DFD1BC] text-[#0D1B2A] hover:bg-[#F2E5D2] rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-5 lg:gap-8 items-start">
          {/* Sidebar: account card + navigation */}
          <aside className="lg:sticky lg:top-28 space-y-4 min-w-0">
            <div className="rounded-3xl bg-[#FDF7EE] p-5 sm:p-6 border border-[#DFD1BC] shadow-[0_14px_32px_-26px_rgba(13,27,42,0.22)]">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0D1B2A] font-serif text-2xl font-semibold text-[#FAF0E2]">
                  {displayName[0].toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg font-semibold text-[#0D1B2A]">{displayName}</p>
                  <p className="truncate text-xs text-[#6C6052]">{displayEmail}</p>
                  {profile?.phone && <p className="truncate text-xs text-[#6C6052]">{profile.phone}</p>}
                </div>
              </div>
              {defaultAddr && (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#F2E5D2] px-3 py-2.5 text-xs text-[#4A443D]">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 text-[#9C6823] shrink-0" />
                  <span>
                    Delivering to <strong className="text-[#0D1B2A]">{defaultAddr.city}{defaultAddr.state ? `, ${defaultAddr.state}` : ''}</strong> {defaultAddr.pincode}
                  </span>
                </p>
              )}
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="mt-4 w-full rounded-xl border border-[#0D1B2A] py-2.5 text-xs font-semibold text-[#0D1B2A] transition-colors hover:bg-[#0D1B2A] hover:text-[#FAF0E2] cursor-pointer"
              >
                Edit profile
              </button>
            </div>

            <nav aria-label="Account sections" className="rounded-3xl bg-[#FDF7EE] p-2 border border-[#DFD1BC] shadow-[0_14px_32px_-26px_rgba(13,27,42,0.22)]">
              <ul className="flex gap-1 overflow-x-auto decorea-h-scroll lg:flex-col">
                {([
                  { id: 'profile', label: 'Overview', icon: User },
                  { id: 'track-order', label: 'My Orders', icon: Truck, count: ordersCount },
                  { id: 'addresses', label: 'Addresses', icon: MapPin, count: profile?.addresses?.length || 0 },
                  { id: 'wishlist', label: 'Saved Pieces', icon: Heart, count: wishlistIds.length },
                  { id: 'settings', label: 'Settings', icon: Key },
                ] as const).map((t) => (
                  <li key={t.id} className="shrink-0 lg:shrink">
                    <button
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        activeTab === t.id ? 'bg-[#0D1B2A] text-[#FAF0E2]' : 'text-[#3F3830] hover:bg-[#F2E5D2]'
                      }`}
                    >
                      <t.icon className="w-4 h-4" />
                      <span className="flex-1 text-left">{t.label}</span>
                      {'count' in t && t.count > 0 && (
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${activeTab === t.id ? 'bg-white/15 text-[#FAF0E2]' : 'bg-[#F2E5D2] text-[#9C6823]'}`}>
                          {t.count}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
                <li className="hidden lg:block border-t border-[#DFD1BC] mt-1 pt-1">
                  <button
                    type="button"
                    onClick={promptSignOut}
                    className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </li>
              </ul>
            </nav>
          </aside>

          <main className="min-w-0 space-y-6">
            {/* TAB 1: OVERVIEW / PERSONAL INFORMATION */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {/* Quick Account Summary Stats */}
                <div className="grid grid-cols-3 gap-3 sm:gap-5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('track-order')}
                    className="bg-[#FDF7EE] rounded-2xl border border-[#DFD1BC] p-4 sm:p-5 text-left hover:border-[#9C6823] transition-colors cursor-pointer"
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8170]">Orders</span>
                    <span className="block font-serif text-2xl sm:text-3xl font-semibold text-[#0D1B2A] mt-1">{ordersCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('wishlist')}
                    className="bg-[#FDF7EE] rounded-2xl border border-[#DFD1BC] p-4 sm:p-5 text-left hover:border-[#9C6823] transition-colors cursor-pointer"
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8170]">Saved</span>
                    <span className="block font-serif text-2xl sm:text-3xl font-semibold text-[#0D1B2A] mt-1">{wishlistIds.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('addresses')}
                    className="bg-[#FDF7EE] rounded-2xl border border-[#DFD1BC] p-4 sm:p-5 text-left hover:border-[#9C6823] transition-colors cursor-pointer"
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8170]">Addresses</span>
                    <span className="block font-serif text-2xl sm:text-3xl font-semibold text-[#0D1B2A] mt-1">{profile?.addresses?.length || 0}</span>
                  </button>
                </div>

                {/* Personal Information Card */}
                <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] shadow-[0_14px_32px_-26px_rgba(13,27,42,0.2)] p-5 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[#DFD1BC]">
                    <div>
                      <h3 className="font-serif font-semibold text-xl text-[#0D1B2A]">Personal Information</h3>
                      <p className="text-xs text-[#6C6052] mt-0.5">Your name, email and phone number.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className="px-5 py-2.5 bg-[#0D1B2A] text-[#FAF0E2] rounded-xl text-xs font-semibold hover:bg-[#9C6823] transition-colors cursor-pointer"
                    >
                      Edit Info
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 bg-[#F2E5D2] rounded-2xl">
                      <span className="font-semibold text-[#6C6052] uppercase tracking-[0.14em] text-[10px]">Full Display Name</span>
                      <p className="font-semibold text-sm text-[#0D1B2A] mt-1">{displayName}</p>
                    </div>
                    <div className="p-4 bg-[#F2E5D2] rounded-2xl">
                      <span className="font-semibold text-[#6C6052] uppercase tracking-[0.14em] text-[10px]">Primary Email</span>
                      <p className="font-semibold text-sm text-[#0D1B2A] mt-1 truncate">{displayEmail}</p>
                    </div>
                    <div className="p-4 bg-[#F2E5D2] rounded-2xl">
                      <span className="font-semibold text-[#6C6052] uppercase tracking-[0.14em] text-[10px]">Mobile Phone Number</span>
                      <p className="font-semibold text-sm text-[#0D1B2A] mt-1">{profile?.phone || 'Not added yet'}</p>
                    </div>
                    <div className="p-4 bg-[#F2E5D2] rounded-2xl">
                      <span className="font-semibold text-[#6C6052] uppercase tracking-[0.14em] text-[10px]">Member Since</span>
                      <p className="font-semibold text-sm text-[#0D1B2A] mt-1">
                        {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/collections')}
                    className="bg-[#FDF7EE] rounded-2xl border border-[#DFD1BC] p-5 flex items-center justify-between hover:border-[#9C6823] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#F2E5D2] text-[#9C6823] flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[#0D1B2A]">Explore Collections</p>
                        <p className="text-xs text-[#6C6052]">Browse our curated collection</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#9C6823]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('track-order')}
                    className="bg-[#FDF7EE] rounded-2xl border border-[#DFD1BC] p-5 flex items-center justify-between hover:border-[#9C6823] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#F2E5D2] text-[#9C6823] flex items-center justify-center">
                        <Truck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[#0D1B2A]">Track Orders</p>
                        <p className="text-xs text-[#6C6052]">Live status &amp; courier details</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#9C6823]" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: MY ORDERS & LIVE TRACKING */}
            {activeTab === 'track-order' && (
              <div className="space-y-6">
                <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] shadow-[0_14px_32px_-26px_rgba(13,27,42,0.2)] p-5 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DFD1BC]">
                    <div>
                      <h3 className="font-serif font-semibold text-xl text-[#0D1B2A] flex items-center gap-2">
                        <Truck className="w-5 h-5 text-[#9C6823]" />
                        My Orders &amp; Shipments
                      </h3>
                      <p className="text-xs text-[#6C6052] mt-0.5">
                        Monitor dispatch, transit milestones, courier AWB, and doorstep delivery for all your DeCorea orders.
                      </p>
                    </div>
                    {customerOrders.length > 0 && (
                      <span className="px-3 py-1 bg-[#F2E5D2] border border-[#DFD1BC] text-[#9C6823] text-xs font-semibold rounded-full self-start sm:self-auto">
                        {customerOrders.length} Order{customerOrders.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  {customerOrders.length === 0 ? (
                    <div className="py-12 sm:py-16 px-4 text-center bg-[#FAF0E2] rounded-2xl border border-[#DFD1BC] space-y-4">
                      <div className="w-20 h-20 mx-auto rounded-full bg-[#F2E5D2] border border-[#DFD1BC] flex items-center justify-center text-[#9C6823]">
                        <PackageOpen className="w-9 h-9" />
                      </div>
                      <div className="space-y-1.5 max-w-sm mx-auto">
                        <h4 className="font-serif font-semibold text-xl text-[#0D1B2A]">No Orders Yet</h4>
                        <p className="text-xs sm:text-sm text-[#6C6052] leading-relaxed">
                          Looks like you haven’t placed any orders yet. Explore our furniture, wall art, lighting, mirrors, and home decor collections.
                        </p>
                      </div>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => navigate('/collections')}
                          className="px-7 py-3 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center gap-2"
                        >
                          <span>Start Browsing</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <OrderTrackingPage embedded={true} initialOrderNumber={selectedOrderToTrack} />

                      <div className="pt-6 border-t border-[#DFD1BC] space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <h4 className="font-semibold text-xs uppercase tracking-[0.16em] text-[#6C6052]">
                            Orders Grouped by Status
                          </h4>
                          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                            {([
                              { id: 'all', label: `All (${customerOrders.length})` },
                              {
                                id: 'active',
                                label: `Active (${customerOrders.filter((o) => !['Delivered', 'Cancelled', 'Refunded'].includes(o.orderStatus)).length})`,
                              },
                              {
                                id: 'delivered',
                                label: `Delivered (${customerOrders.filter((o) => o.orderStatus === 'Delivered').length})`,
                              },
                              {
                                id: 'cancelled',
                                label: `Cancelled (${customerOrders.filter((o) => isOrderCancelled(o)).length})`,
                              },
                            ] as const).map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setOrderGroupFilter(tab.id)}
                                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                                  orderGroupFilter === tab.id
                                    ? tab.id === 'cancelled'
                                      ? 'bg-neutral-900 text-white'
                                      : 'bg-[#0D1B2A] text-[#FAF0E2]'
                                    : 'bg-[#FAF0E2] border border-[#DFD1BC] text-[#5C5145] hover:border-[#9C6823]'
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {([
                          {
                            key: 'active',
                            title: 'Active & In Progress',
                            list: customerOrders.filter((o) => !['Delivered', 'Cancelled', 'Refunded'].includes(o.orderStatus)),
                          },
                          {
                            key: 'delivered',
                            title: 'Delivered',
                            list: customerOrders.filter((o) => o.orderStatus === 'Delivered'),
                          },
                          {
                            key: 'cancelled',
                            title: 'Cancelled Orders',
                            list: customerOrders.filter((o) => isOrderCancelled(o)),
                          },
                        ] as const)
                          .filter((g) => g.list.length > 0 && (orderGroupFilter === 'all' || orderGroupFilter === g.key))
                          .map((group) => (
                            <div key={group.key} className="space-y-3">
                              <p
                                className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                                  group.key === 'cancelled' ? 'text-neutral-600' : 'text-[#9C6823]'
                                }`}
                              >
                                {group.title} ({group.list.length})
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {group.list.map((ord) => {
                                  const cancelled = isOrderCancelled(ord);
                                  const cancellable = canCancelOrder(ord);
                                  return (
                                    <div
                                      key={ord.id}
                                      className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-colors ${
                                        cancelled
                                          ? 'grayscale bg-neutral-50 border-neutral-300 text-neutral-800'
                                          : 'bg-[#FAF0E2] border-[#DFD1BC] hover:border-[#9C6823]'
                                      }`}
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <span className="font-semibold text-xs text-[#0D1B2A] block font-mono">
                                            #{ord.orderNumber}
                                          </span>
                                          <span className="text-[11px] text-[#6C6052]">
                                            {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                              day: 'numeric',
                                              month: 'short',
                                              year: 'numeric',
                                            })}
                                          </span>
                                        </div>
                                        <span
                                          className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                            cancelled
                                              ? 'bg-neutral-900 text-white'
                                              : ord.orderStatus === 'Delivered'
                                              ? 'bg-[#0D1B2A] text-[#FAF0E2]'
                                              : 'bg-[#F2E5D2] border border-[#9C6823]/40 text-[#9C6823]'
                                          }`}
                                        >
                                          {ord.orderStatus}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-3 text-xs">
                                        {ord.items?.[0]?.image && (
                                          <img
                                            src={ord.items[0].image}
                                            alt={ord.items[0].name}
                                            className={`w-12 h-12 rounded-xl object-contain bg-white border p-1 shrink-0 ${
                                              cancelled ? 'grayscale border-neutral-300' : 'border-[#E6DAC7]'
                                            }`}
                                          />
                                        )}
                                        <div className="min-w-0 flex-1 space-y-0.5">
                                          <p className={`font-semibold text-xs truncate ${cancelled ? 'line-through text-neutral-600' : 'text-[#0D1B2A]'}`}>
                                            {ord.items?.[0]?.name || 'DeCorea Order'}
                                            {(ord.items || []).length > 1 ? ` +${ord.items.length - 1} more` : ''}
                                          </p>
                                          <p className="text-[11px] text-[#6C6052]">
                                            ₹{Number(ord.total || 0).toLocaleString('en-IN')} · {(ord.items || []).length} item
                                            {(ord.items || []).length === 1 ? '' : 's'}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2 pt-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSelectedOrderToTrack(ord.orderNumber);
                                            window.scrollTo({ top: 280, behavior: 'smooth' });
                                          }}
                                          className={`flex-1 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                            cancelled
                                              ? 'bg-neutral-900 hover:bg-neutral-700 text-white'
                                              : 'bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2]'
                                          }`}
                                        >
                                          <Truck className="w-3.5 h-3.5" />
                                          <span>{cancelled ? 'View Order' : 'Track & Details'}</span>
                                        </button>
                                        {cancellable && (
                                          <button
                                            type="button"
                                            onClick={() => setCancelOrderTarget(ord)}
                                            className="px-3.5 py-2.5 border border-neutral-800 text-neutral-900 hover:bg-neutral-900 hover:text-white text-[11px] font-semibold uppercase tracking-wider rounded-xl transition-colors cursor-pointer shrink-0"
                                          >
                                            Cancel
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                      </div>
                      {cancelOrderTarget && (
                        <CancelOrderModal
                          order={cancelOrderTarget}
                          onClose={() => setCancelOrderTarget(null)}
                          onCancelled={() => {
                            const uid = user?.uid || profile?.uid;
                            if (uid) {
                              getCustomerOrders(uid, user?.email || profile?.email).then((list) => {
                                setCustomerOrders(list || []);
                                setOrdersCount((list || []).length);
                              });
                            }
                          }}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SAVED ADDRESSES */}
            {activeTab === 'addresses' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FDF7EE] p-5 rounded-3xl border border-[#DFD1BC]">
                  <div>
                    <h3 className="font-serif font-semibold text-xl text-[#0D1B2A]">Saved Delivery Addresses</h3>
                    <p className="text-xs text-[#6C6052] mt-0.5">Manage your shipping destinations for fast checkout.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddressId(null);
                      setAddrForm({
                        fullName: displayName,
                        phone: profile?.phone || '',
                        email: displayEmail,
                        street: '',
                        landmark: '',
                        city: '',
                        state: '',
                        pincode: '',
                        isDefault: false,
                      });
                      setShowAddressForm(!showAddressForm);
                    }}
                    className="px-5 py-2.5 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer shrink-0 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    {showAddressForm ? 'Close Form' : 'Add New Address'}
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={handleSaveAddressForm} className="bg-[#FDF7EE] p-6 sm:p-8 rounded-3xl border border-[#9C6823]/40 space-y-4 animate-fadeIn shadow-md">
                    <div className="flex items-center justify-between pb-3 border-b border-[#DFD1BC]">
                      <h4 className="font-serif font-semibold text-lg text-[#0D1B2A]">
                        {editingAddressId ? 'Edit Shipping Address' : 'Add New Delivery Address'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="text-[#6C6052] hover:text-[#0D1B2A] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">Full Receiver Name *</label>
                        <input
                          type="text"
                          required
                          value={addrForm.fullName}
                          onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">Contact Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={addrForm.phone}
                          onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">Street Address / House No. *</label>
                        <input
                          type="text"
                          required
                          placeholder="House No, Apartment, Street name"
                          value={addrForm.street}
                          onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">Landmark (Optional)</label>
                        <input
                          type="text"
                          placeholder="Near metro station, park, etc."
                          value={addrForm.landmark || ''}
                          onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">Postal Pincode *</label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          inputMode="numeric"
                          value={addrForm.pincode}
                          onChange={async (e) => {
                            const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setAddrForm((f) => ({ ...f, pincode: pin }));
                            if (pin.length === 6) {
                              setPinStatus('loading');
                              const place = await lookupPincode(pin);
                              if (place) {
                                setAddrForm((f) => (f.pincode === pin ? { ...f, city: place.city || f.city, state: place.state || f.state } : f));
                                setPinStatus('done');
                              } else setPinStatus('fail');
                            } else setPinStatus('idle');
                          }}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                        <p className="mt-1 text-[10px] text-[#6C6052]">
                          {pinStatus === 'loading' ? 'Finding city and state...' : pinStatus === 'done' ? 'City and state auto-filled.' : pinStatus === 'fail' ? 'Pincode not found — please type city & state.' : 'City and state auto-fill from pincode.'}
                        </p>
                      </div>

                      <div>
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">City / District *</label>
                        <input
                          type="text"
                          required
                          value={addrForm.city}
                          onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#5C5145] uppercase tracking-[0.12em] mb-1">State *</label>
                        <input
                          type="text"
                          required
                          value={addrForm.state}
                          onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-[#DFD1BC] bg-[#FAF0E2] rounded-xl text-sm focus:border-[#9C6823] outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                        <input
                          type="checkbox"
                          id="isDefaultAddrCheck"
                          checked={addrForm.isDefault}
                          onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                          className="rounded accent-[#0D1B2A]"
                        />
                        <label htmlFor="isDefaultAddrCheck" className="text-xs text-[#0D1B2A] font-medium cursor-pointer">
                          Set as my default shipping address
                        </label>
                      </div>
                    </div>

                    <div className="pt-3 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="px-4 py-2.5 border border-[#DFD1BC] text-[#0D1B2A] rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                      >
                        {editingAddressId ? 'Update Address' : 'Save Address'}
                      </button>
                    </div>
                  </form>
                )}

                {!profile?.addresses || profile.addresses.length === 0 ? (
                  <div className="bg-[#FDF7EE] rounded-3xl p-12 text-center border border-[#DFD1BC]">
                    <MapPin className="w-10 h-10 text-[#9C6823] mx-auto mb-3" />
                    <h3 className="font-serif font-semibold text-lg text-[#0D1B2A]">No saved addresses</h3>
                    <p className="text-xs text-[#6C6052] mt-1">Add your shipping details for faster checkout.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {profile.addresses.map((addr, i) => (
                      <div
                        key={addr.id || i}
                        className={`bg-[#FDF7EE] p-6 rounded-3xl border ${
                          addr.isDefault ? 'border-[#9C6823] ring-1 ring-[#9C6823]/20 shadow-sm' : 'border-[#DFD1BC]'
                        } flex flex-col justify-between text-xs space-y-4`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-[#0D1B2A] text-sm">{addr.fullName}</span>
                            {addr.isDefault ? (
                              <span className="text-[10px] font-semibold bg-[#0D1B2A] text-[#FAF0E2] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                Default
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMakeDefaultAddress(addr.id)}
                                className="text-[10px] text-[#9C6823] hover:underline font-semibold cursor-pointer"
                              >
                                Set as Default
                              </button>
                            )}
                          </div>

                          <p className="text-[#5C5145] leading-relaxed">{addr.street}</p>
                          {addr.landmark && <p className="text-[#6C6052] text-[11px]">Landmark: {addr.landmark}</p>}
                          <p className="text-[#0D1B2A] font-medium mt-0.5">{addr.city}, {addr.state} - {addr.pincode}</p>
                          <p className="text-[#6C6052] mt-2">
                            <i className="fa-solid fa-phone mr-1.5 text-[10px] text-[#9C6823]" aria-hidden="true" />
                            {addr.phone}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#DFD1BC] flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => handleStartEditAddress(addr)}
                            className="text-[#0D1B2A] hover:text-[#9C6823] flex items-center gap-1 text-xs font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id, i)}
                            className="text-[#8E8170] hover:text-rose-700 flex items-center gap-1 text-xs font-medium cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: WISHLIST / SAVED PIECES */}
            {activeTab === 'wishlist' && (
              <div>
                {wishlistProducts.length === 0 ? (
                  <div className="bg-[#FDF7EE] rounded-3xl p-12 text-center border border-[#DFD1BC]">
                    <Heart className="w-10 h-10 text-[#9C6823] mx-auto mb-3" />
                    <h3 className="font-serif font-semibold text-xl text-[#0D1B2A]">Your wishlist is empty</h3>
                    <p className="text-xs text-[#6C6052] mt-1">Tap the heart icon on any piece to save it here for later.</p>
                    <button
                      type="button"
                      onClick={() => navigate('/collections')}
                      className="mt-5 px-6 py-2.5 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Browse Collections &rarr;
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlistProducts.map((p) => (
                      <ProductCard key={p.id} product={p} navigate={navigate} onQuickView={onQuickView} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: ACCOUNT SECURITY & SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] shadow-[0_14px_32px_-26px_rgba(13,27,42,0.2)] p-5 sm:p-8 space-y-8">
                <div>
                  <h3 className="font-serif font-semibold text-xl text-[#0D1B2A] flex items-center gap-2">
                    <Key className="w-5 h-5 text-[#9C6823]" />
                    Account Security &amp; Preferences
                  </h3>
                  <p className="text-xs text-[#6C6052] mt-1">Manage password recovery and communication preferences.</p>
                </div>

                <div className="p-5 bg-[#F2E5D2] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-xs text-[#0D1B2A] uppercase tracking-[0.14em]">Account Password</h4>
                    <p className="text-xs text-[#6C6052] mt-0.5">
                      Request password recovery instructions for your registered email address.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestPasswordReset}
                    disabled={passwordResetSent}
                    className="px-5 py-2.5 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {passwordResetSent ? 'Recovery Sent' : 'Reset Password'}
                  </button>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-xs text-[#0D1B2A] uppercase tracking-[0.14em]">Communication Preferences</h4>

                  <label className="p-4 border border-[#DFD1BC] bg-[#FAF0E2] rounded-2xl flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-[#9C6823]" />
                      <div>
                        <p className="text-xs font-semibold text-[#0D1B2A]">Order &amp; Delivery Updates</p>
                        <p className="text-[11px] text-[#6C6052]">Receive dispatch, tracking, and delivery status notifications.</p>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={whatsappAlerts}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setWhatsappAlerts(checked);
                        try { localStorage.setItem('decorea_pref_whatsapp', checked ? '1' : '0'); } catch { /* ignore */ }
                        updatePreferences({ whatsappAlerts: checked }).catch(() => undefined);
                      }}
                      className="w-4 h-4 accent-[#0D1B2A] cursor-pointer"
                    />
                  </label>

                  <label className="p-4 border border-[#DFD1BC] bg-[#FAF0E2] rounded-2xl flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-5 h-5 text-[#9C6823]" />
                      <div>
                        <p className="text-xs font-semibold text-[#0D1B2A]">New Collections &amp; Editorial Notes</p>
                        <p className="text-[11px] text-[#6C6052]">Early previews of Maison &amp; Heritage seasonal launches.</p>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={designUpdates}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setDesignUpdates(checked);
                        try { localStorage.setItem('decorea_pref_updates', checked ? '1' : '0'); } catch { /* ignore */ }
                        updatePreferences({ designUpdates: checked }).catch(() => undefined);
                      }}
                      className="w-4 h-4 accent-[#0D1B2A] cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={promptSignOut}
              className="lg:hidden flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD1BC] bg-[#FDF7EE] py-3 text-sm font-semibold text-rose-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </main>
        </div>
      </div>
    </div>
  );
};
