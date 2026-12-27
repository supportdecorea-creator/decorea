import React from 'react';
import { LogOut, X, User as UserIcon } from './Icons';

interface SignOutConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  userEmail?: string | null;
  userName?: string | null;
  isSigningOut?: boolean;
}

export const SignOutConfirmModal: React.FC<SignOutConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  userEmail,
  userName,
  isSigningOut = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0D1B2A]/70 backdrop-blur-xs transition-opacity animate-fadeIn"
        onClick={onClose}
      />

      {/* DeCorea Sign Out Modal */}
      <div className="relative bg-[#FAF0E2] border border-[#DFD1BC] shadow-2xl max-w-md w-full rounded-3xl p-6 sm:p-7 z-10 animate-scaleUp space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F2E5D2] border border-[#DFD1BC] text-[#9C6823] flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4 text-[#9C6823]" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-[#0D1B2A]">
                Sign Out
              </h3>
              <p className="text-xs text-[#6C6052] mt-0.5">
                DeCorea Account
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8E8170] hover:text-[#0D1B2A] hover:bg-[#F2E5D2] rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#5C5145] leading-relaxed">
          Are you sure you want to sign out? You will need to log back in to access your saved orders, addresses, and wishlist.
        </p>

        {/* User Account Info */}
        {(userName || userEmail) && (
          <div className="bg-[#FDF7EE] p-3 rounded-2xl border border-[#DFD1BC] flex items-center gap-3 text-xs">
            <div className="w-8 h-8 rounded-full bg-[#0D1B2A] text-[#FAF0E2] flex items-center justify-center font-bold text-xs shrink-0">
              <UserIcon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-[#0D1B2A] block truncate">
                {userName || 'Logged In Account'}
              </span>
              {userEmail && (
                <span className="text-[#6C6052] text-[11px] block truncate">
                  {userEmail}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSigningOut}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#DFD1BC] text-[#0D1B2A] hover:bg-[#F2E5D2] text-xs font-semibold transition-colors cursor-pointer"
          >
            Stay Signed In
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSigningOut}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isSigningOut ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      </div>
    </div>
  );
};
