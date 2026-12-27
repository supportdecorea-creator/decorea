import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DeCoreaLogo } from './DeCoreaLogo';

/**
 * Minimal celestial & scalloped cloud heritage artwork in DeCorea's
 * Midnight Navy (#0D1B2A) & Antique Brass (#C49652) theme framing the auth card.
 */
const AuthBackdropArt: React.FC = () => (
  <svg
    viewBox="0 0 1440 900"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="absolute inset-0 w-full h-full pointer-events-none select-none"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    {/* Soft ambient brass glow */}
    <defs>
      <radialGradient id="decorea-auth-glow" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#9C6823" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#0D1B2A" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#decorea-auth-glow)" />

    {/* Top-right swirling heritage clouds */}
    <g stroke="#C49652" strokeWidth="1" strokeOpacity="0.38" fill="#13263B" fillOpacity="0.35">
      <path d="M1080 -10 C1105 42 1152 68 1208 56 C1232 98 1288 118 1338 96 C1372 132 1420 134 1460 112 L1460 -10 Z" />
      <path d="M1140 -10 C1158 32 1196 50 1240 42 C1262 76 1308 92 1352 74 C1382 104 1424 106 1460 88" fill="none" strokeOpacity="0.48" />
      <path d="M1215 -10 C1230 18 1258 32 1288 26 C1306 50 1340 60 1372 48" fill="none" strokeOpacity="0.32" />
    </g>

    {/* Top-left delicate cloud arch */}
    <g stroke="#C49652" strokeWidth="1" strokeOpacity="0.34" fill="#13263B" fillOpacity="0.28">
      <path d="M-20 150 C36 168 88 142 108 96 C158 106 208 78 222 30 C264 38 308 18 332 -10 L-20 -10 Z" />
      <path d="M-20 118 C28 134 72 112 90 74 C134 82 178 58 192 16" fill="none" strokeOpacity="0.42" />
    </g>

    {/* Bottom-left heritage clouds */}
    <g stroke="#C49652" strokeWidth="1" strokeOpacity="0.38" fill="#13263B" fillOpacity="0.35">
      <path d="M-20 715 C32 694 82 712 108 756 C156 738 214 756 238 804 C282 792 326 814 348 860 C382 856 410 878 424 910 L-20 910 Z" />
      <path d="M-20 754 C24 736 68 752 92 790 C138 774 188 790 212 832 C252 822 292 840 314 880" fill="none" strokeOpacity="0.45" />
    </g>

    {/* Bottom-right clouds */}
    <g stroke="#C49652" strokeWidth="1" strokeOpacity="0.38" fill="#13263B" fillOpacity="0.35">
      <path d="M1460 698 C1408 676 1352 694 1326 742 C1276 724 1218 746 1192 796 C1148 784 1102 808 1080 854 C1046 850 1018 874 1004 910 L1460 910 Z" />
      <path d="M1460 738 C1416 718 1368 734 1344 776 C1298 760 1246 778 1222 822 C1180 812 1140 832 1118 872" fill="none" strokeOpacity="0.45" />
    </g>

    {/* Subtle architectural celestial medallion on left edge */}
    <g transform="translate(210 470)" stroke="#C49652" strokeWidth="0.9" strokeOpacity="0.32">
      <circle cx="0" cy="0" r="82" fill="none" />
      <circle cx="0" cy="0" r="66" strokeDasharray="3 6" />
      <circle cx="0" cy="0" r="46" fill="#C49652" fillOpacity="0.04" />
      <path d="M0 -82 L0 82 M-82 0 L82 0" strokeOpacity="0.16" />
      <path d="M-58 -58 L58 58 M58 -58 L-58 58" strokeOpacity="0.12" />
    </g>

    {/* Subtle crescent moon & ring on right edge */}
    <g transform="translate(1245 360)" stroke="#C49652" strokeWidth="0.9" strokeOpacity="0.32">
      <circle cx="0" cy="0" r="56" fill="none" />
      <circle cx="0" cy="0" r="42" strokeDasharray="2 5" />
      <path d="M-12 -24 A26 26 0 1 0 -12 24 A19 19 0 1 1 -12 -24 Z" fill="#E5CAA0" fillOpacity="0.14" strokeOpacity="0.48" />
    </g>

    {/* Minimal four-point antique brass stars */}
    {[
      [145, 210, 1.1],
      [295, 165, 0.75],
      [375, 290, 0.6],
      [105, 595, 0.8],
      [340, 680, 1.0],
      [430, 110, 0.55],
      [1015, 145, 0.65],
      [1130, 215, 1.05],
      [1330, 215, 0.7],
      [1365, 520, 0.95],
      [1160, 635, 0.75],
      [995, 765, 0.6],
      [185, 345, 0.55],
      [1290, 620, 0.5],
    ].map(([cx, cy, s], i) => (
      <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`} fill="#E5CAA0" fillOpacity="0.52">
        <path d="M0 -10 L1.8 -1.8 L10 0 L1.8 1.8 L0 10 L-1.8 1.8 L-10 0 L-1.8 -1.8 Z" />
      </g>
    ))}

    {/* Fine dust specks */}
    {[
      [88, 300], [260, 275], [320, 565], [160, 740], [450, 795],
      [1080, 310], [1190, 120], [1390, 385], [1220, 525], [1070, 705],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r="1.6" fill="#E5CAA0" fillOpacity="0.4" />
    ))}

    {/* Fine spiral accents inside corner clouds */}
    <g stroke="#E5CAA0" strokeWidth="0.75" fill="none" strokeOpacity="0.32">
      <path d="M1260 66 C1260 52 1278 50 1282 62 C1286 72 1270 78 1264 72" />
      <path d="M150 788 C150 774 168 772 172 784 C176 794 160 800 154 794" />
      <path d="M1292 784 C1292 770 1310 768 1314 780 C1318 790 1302 796 1296 790" />
    </g>
  </svg>
);

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    login,
    register,
    loginWithGoogle,
    resetPassword,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      if (authModalTab === 'login') {
        await login(email, password);
      } else if (authModalTab === 'register') {
        if (!name.trim()) throw new Error('Please enter your full name.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        await register(email, password, name, phone);
      } else if (authModalTab === 'forgot') {
        await resetPassword(email);
        setSuccessMsg('If an account exists for this email, password recovery instructions have been sent.');
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to complete request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6">
      {/* Scoped autofill tint so Chrome matches #FDF7EE instead of blue */}
      <style>{`
        .decorea-auth-input:-webkit-autofill,
        .decorea-auth-input:-webkit-autofill:hover,
        .decorea-auth-input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px #FDF7EE inset !important;
          -webkit-text-fill-color: #0D1B2A !important;
          caret-color: #0D1B2A;
          transition: background-color 9999s ease-in-out 0s;
        }
      `}</style>

      {/* Deep Midnight Navy Backdrop with Minimal Heritage Cloud & Brass Artwork */}
      <div
        className="fixed inset-0 bg-[#0D1B2A]/88 backdrop-blur-sm transition-opacity"
        onClick={closeAuthModal}
      >
        <AuthBackdropArt />
      </div>

      {/* Centered Card — Exact #FAF0E2 Logo Background for ZERO Seam */}
      <div className="relative bg-[#FAF0E2] border border-[#DFD1BC] rounded-3xl shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)] max-w-md w-full p-7 sm:p-10 z-10 animate-fadeIn">
        {/* Subtle inner brass corner frame line */}
        <div className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-[#9C6823]/15" />

        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center text-[#6C6052] hover:text-[#0D1B2A] hover:bg-[#EDE0CC]/70 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative text-center mb-6">
          <div className="flex justify-center mb-3">
            <DeCoreaLogo size={64} />
          </div>
          <h3 className="font-serif text-3xl text-[#0D1B2A] font-medium">
            {authModalTab === 'login' && 'Welcome to DeCorea'}
            {authModalTab === 'register' && 'Create an Account'}
            {authModalTab === 'forgot' && 'Reset Password'}
          </h3>
          <p className="text-xs text-[#6C6052] mt-1.5 leading-relaxed">
            {authModalTab === 'login' && 'Sign in to view your orders, wishlist & saved addresses.'}
            {authModalTab === 'register' && 'Join our collector circle for seamless checkout & order tracking.'}
            {authModalTab === 'forgot' && 'Enter your email address to recover access.'}
          </p>
        </div>

        {authModalTab !== 'forgot' && (
          <div className="relative flex border-b border-[#DFD1BC] mb-6 text-[11px] tracking-[0.16em] uppercase">
            <button
              type="button"
              onClick={() => {
                setError(null);
                openAuthModal('login');
              }}
              className={`flex-1 pb-3 transition-colors cursor-pointer ${
                authModalTab === 'login'
                  ? 'border-b-2 border-[#0D1B2A] text-[#0D1B2A] font-semibold'
                  : 'text-[#8E8170] hover:text-[#0D1B2A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                openAuthModal('register');
              }}
              className={`flex-1 pb-3 transition-colors cursor-pointer ${
                authModalTab === 'register'
                  ? 'border-b-2 border-[#0D1B2A] text-[#0D1B2A] font-semibold'
                  : 'text-[#8E8170] hover:text-[#0D1B2A]'
              }`}
            >
              Register
            </button>
          </div>
        )}

        {error && (
          <div className="relative mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="relative mb-4 p-3 rounded-xl bg-[#F2E5D2] border border-[#C49652] text-[#0D1B2A] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#9C6823] shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative space-y-4">
          {authModalTab === 'register' && (
            <>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#5C5145] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="decorea-auth-input w-full h-11 pl-10 pr-3 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-sm text-[#0D1B2A] placeholder-[#9B8F7E] focus:outline-none focus:border-[#9C6823]"
                  />
                  <User className="w-4 h-4 text-[#9C6823]/75 absolute left-3.5 top-3.5" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#5C5145] mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="decorea-auth-input w-full h-11 pl-10 pr-3 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-sm text-[#0D1B2A] placeholder-[#9B8F7E] focus:outline-none focus:border-[#9C6823]"
                  />
                  <Phone className="w-4 h-4 text-[#9C6823]/75 absolute left-3.5 top-3.5" />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#5C5145] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="decorea-auth-input w-full h-11 pl-10 pr-3 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-sm text-[#0D1B2A] placeholder-[#9B8F7E] focus:outline-none focus:border-[#9C6823]"
              />
              <Mail className="w-4 h-4 text-[#9C6823]/75 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {authModalTab !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#5C5145]">
                  Password
                </label>
                {authModalTab === 'login' && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('forgot')}
                    className="text-[11px] text-[#9C6823] hover:text-[#0D1B2A] font-medium cursor-pointer"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="decorea-auth-input w-full h-11 pl-10 pr-3 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-sm text-[#0D1B2A] placeholder-[#9B8F7E] focus:outline-none focus:border-[#9C6823]"
                />
                <Lock className="w-4 h-4 text-[#9C6823]/75 absolute left-3.5 top-3.5" />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-[11px] font-semibold tracking-[0.2em] uppercase shadow-[0_10px_24px_-10px_rgba(13,27,42,0.45)] transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : authModalTab === 'login'
              ? 'Sign In'
              : authModalTab === 'register'
              ? 'Create Account'
              : 'Send Recovery Link'}
          </button>
        </form>

        {authModalTab !== 'forgot' && (
          <div className="relative mt-5">
            <div className="relative flex items-center justify-center my-4">
              <span className="border-t border-[#DFD1BC] w-full" />
              <span className="bg-[#FAF0E2] px-3 text-[10px] tracking-[0.16em] uppercase text-[#8E8170] shrink-0">
                Or
              </span>
              <span className="border-t border-[#DFD1BC] w-full" />
            </div>
            <button
              type="button"
              onClick={async () => {
                setError(null);
                setSuccessMsg(null);
                setLoading(true);
                try {
                  await loginWithGoogle();
                } catch (err: any) {
                  setError(err?.message || 'Unable to sign in with Google.');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] hover:border-[#9C6823] text-xs font-medium tracking-[0.06em] text-[#0D1B2A] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <i className="fa-brands fa-google text-[#9C6823]" />
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {authModalTab === 'forgot' && (
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="relative block w-full text-center text-xs text-[#6C6052] hover:text-[#0D1B2A] mt-5 cursor-pointer"
          >
            ← Back to Sign In
          </button>
        )}
      </div>
    </div>
  );
};
