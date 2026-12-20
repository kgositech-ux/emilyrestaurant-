import React, { useEffect, useState } from 'react';
import { CheckCircle2, Trash2, UserCheck } from 'lucide-react';
import type { SocialPlatform, UserAccount } from '../types';
import {
  FIELD_LIMITS,
  SOCIAL_PLATFORMS,
  formatShortDate,
  validateUserAccountInput,
} from '../utils/crmLogic';

interface AccountSectionProps {
  isAuthenticated: boolean;
  account: UserAccount | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateAccount: (updates: {
    displayName: string;
    phone: string;
    preferredPlatform: SocialPlatform;
    dietaryNotes: string;
    newsletterOptIn: boolean;
  }) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
  isAuthenticated,
  account,
  onSignIn,
  onSignOut,
  onUpdateAccount,
  onDeleteAccount,
}) => {
  const [displayName, setDisplayName] = useState(account?.displayName || '');
  const [phone, setPhone] = useState(account?.phone || '');
  const [preferredPlatform, setPreferredPlatform] = useState<SocialPlatform>(
    account?.preferredPlatform || 'Instagram'
  );
  const [dietaryNotes, setDietaryNotes] = useState(account?.dietaryNotes || '');
  const [newsletterOptIn, setNewsletterOptIn] = useState(account?.newsletterOptIn ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (account) {
      setDisplayName(account.displayName);
      setPhone(account.phone);
      setPreferredPlatform(account.preferredPlatform);
      setDietaryNotes(account.dietaryNotes);
      setNewsletterOptIn(account.newsletterOptIn);
    }
  }, [account]);

  if (!isAuthenticated || !account) {
    return (
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-white border border-[#E5E3DD] rounded-xl p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center mx-auto">
            <UserCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h1 className="font-editorial text-3xl font-semibold text-[#161816]">
              Self-Managed Guest Account
            </h1>
            <p className="text-sm text-[#575B56] leading-relaxed">
              Sign in with Google to create and manage your personal Emily Restaurant profile,
              dining preferences, phone number, and newsletter settings.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </section>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    const validation = validateUserAccountInput({
      displayName,
      phone,
      preferredPlatform,
      dietaryNotes,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onUpdateAccount({
        displayName: displayName.trim(),
        phone: phone.trim(),
        preferredPlatform,
        dietaryNotes: dietaryNotes.trim(),
        newsletterOptIn,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DD] pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1B4D3E]">Self-Managed Profile</p>
          <h1 className="font-editorial text-4xl font-semibold text-[#161816]">
            My Account Settings
          </h1>
          <p className="text-xs text-[#575B56]">
            {account.email} · Role: {account.role === 'admin' ? 'Administrator' : 'Member'} · Joined{' '}
            {formatShortDate(account.joinedAtMs)}
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="px-4 py-2 text-xs font-medium bg-white border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-colors self-start cursor-pointer"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-white border border-[#E5E3DD] rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="acct-name" className="block text-xs font-medium text-[#161816]">
                Display Name
              </label>
              <input
                id="acct-name"
                type="text"
                maxLength={FIELD_LIMITS.displayNameMax}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
              />
              {errors.displayName && <p className="text-xs text-[#B91C1C]">{errors.displayName}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="acct-phone" className="block text-xs font-medium text-[#161816]">
                Phone Number
              </label>
              <input
                id="acct-phone"
                type="tel"
                maxLength={FIELD_LIMITS.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
              />
              {errors.phone && <p className="text-xs text-[#B91C1C]">{errors.phone}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acct-platform" className="block text-xs font-medium text-[#161816]">
              Where Did You Discover Emily Restaurant?
            </label>
            <select
              id="acct-platform"
              value={preferredPlatform}
              onChange={(e) => setPreferredPlatform(e.target.value as SocialPlatform)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
            >
              {SOCIAL_PLATFORMS.map((plat) => (
                <option key={plat} value={plat}>
                  {plat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acct-dietary" className="block text-xs font-medium text-[#161816]">
              Dietary Notes &amp; Table Preferences
            </label>
            <textarea
              id="acct-dietary"
              rows={3}
              maxLength={FIELD_LIMITS.dietaryNotesMax}
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              placeholder="Allergies, preferred seating, wine preferences..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
            />
            {errors.dietaryNotes && (
              <p className="text-xs text-[#B91C1C]">{errors.dietaryNotes}</p>
            )}
          </div>

          <label className="flex items-center gap-3 text-sm text-[#161816] cursor-pointer">
            <input
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(e) => setNewsletterOptIn(e.target.checked)}
              className="w-4 h-4 accent-[#1B4D3E]"
            />
            <span>Receive seasonal menu dispatches and cellar tasting invitations</span>
          </label>

          {savedNotice && (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#166534] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Your account preferences have been saved to Cloud Firestore.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Account Changes'}
          </button>
        </form>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#161816]">Data &amp; Privacy</h2>
            <p className="text-xs text-[#575B56] leading-relaxed">
              Your personal profile details are isolated in Cloud Firestore and readable only by you
              and Emily Restaurant&apos;s designated administrator.
            </p>
            <div className="pt-3 border-t border-[#E5E3DD]">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Delete My Profile Record
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-[#991B1B]">
                    Confirm deleting your Firestore profile record and signing out?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onDeleteAccount}
                      className="px-3 py-1.5 text-xs font-medium bg-[#B91C1C] text-white rounded-md cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#575B56] border border-[#E5E3DD] rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
