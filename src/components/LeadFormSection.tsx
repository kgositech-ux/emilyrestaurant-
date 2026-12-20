import React, { useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import type { LeadRecord, LeadStatus, SocialPlatform } from '../types';
import {
  FIELD_LIMITS,
  LEAD_STATUSES,
  SOCIAL_PLATFORMS,
  formatShortDate,
  validateLeadInput,
} from '../utils/crmLogic';

interface LeadFormSectionProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  userName: string | null;
  myLeads: LeadRecord[];
  onSignIn: () => void;
  onSubmitLead: (input: {
    name: string;
    phone: string;
    email: string;
    socialPlatform: SocialPlatform;
    status: LeadStatus;
    notes: string;
  }) => Promise<void>;
}

export const LeadFormSection: React.FC<LeadFormSectionProps> = ({
  isAuthenticated,
  isAdmin,
  userEmail,
  userName,
  myLeads,
  onSignIn,
  onSubmitLead,
}) => {
  const [name, setName] = useState(userName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(userEmail || '');
  const [socialPlatform, setSocialPlatform] = useState<SocialPlatform>('Instagram');
  const [status, setStatus] = useState<LeadStatus>('New');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess(null);
    setSubmitError(null);

    const effectiveStatus: LeadStatus = isAdmin ? status : 'New';
    const validation = validateLeadInput({
      name,
      phone,
      email,
      socialPlatform,
      status: effectiveStatus,
      notes,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    if (!isAuthenticated) {
      setSubmitError('Please sign in with Google first to save this lead directly into Cloud Firestore.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitLead({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        socialPlatform,
        status: effectiveStatus,
        notes: notes.trim(),
      });
      setSubmitSuccess(`Saved lead for ${name.trim()} (${socialPlatform} · ${effectiveStatus}).`);
      setName('');
      setPhone('');
      setEmail('');
      setNotes('');
      setStatus('New');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save lead record. Please verify your inputs.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#1B4D3E]">Lead Capture &amp; Attribution</p>
          <h1 className="font-editorial text-4xl font-semibold text-[#161816] leading-tight">
            Add a Guest or Event Lead
          </h1>
          <p className="text-sm text-[#575B56] leading-relaxed">
            Record prospective diners, private dining inquiries, or event hosts along with the
            social platform where they discovered Emily Restaurant. Every entry is stored in
            Cloud Firestore.
          </p>

          <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#161816]">What We Track Per Lead</h2>
            <ul className="space-y-2 text-xs text-[#575B56]">
              <li>Full Guest or Contact Name</li>
              <li>Direct Phone Number for Reservation Follow-up</li>
              <li>Verified Email Address</li>
              <li>Social Discovery Platform (Instagram, Facebook, TikTok, X, YouTube)</li>
              <li>Pipeline Status (New, Contacted, Qualified, Booked)</li>
            </ul>
          </div>

          {!isAuthenticated && (
            <div className="bg-[#F3F2EF] border border-[#E5E3DD] rounded-xl p-6 space-y-3">
              <p className="text-sm font-semibold text-[#161816]">Sign in to save to Firestore</p>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Google Sign-In ensures verified identity before writing guest contact records to the
                database.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-[#E5E3DD] rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="lead-name" className="block text-xs font-medium text-[#161816]">
                  Full Name
                </label>
                <input
                  id="lead-name"
                  type="text"
                  maxLength={FIELD_LIMITS.leadNameMax}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                />
                {errors.name && <p className="text-xs text-[#B91C1C]">{errors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lead-phone" className="block text-xs font-medium text-[#161816]">
                  Phone Number
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  maxLength={FIELD_LIMITS.phoneMax}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-8910"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                />
                {errors.phone && <p className="text-xs text-[#B91C1C]">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="lead-email" className="block text-xs font-medium text-[#161816]">
                  Email Address
                </label>
                <input
                  id="lead-email"
                  type="email"
                  maxLength={FIELD_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                />
                {errors.email && <p className="text-xs text-[#B91C1C]">{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lead-platform" className="block text-xs font-medium text-[#161816]">
                  Social Platform Found Us
                </label>
                <select
                  id="lead-platform"
                  value={socialPlatform}
                  onChange={(e) => setSocialPlatform(e.target.value as SocialPlatform)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                >
                  {SOCIAL_PLATFORMS.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
                {errors.socialPlatform && (
                  <p className="text-xs text-[#B91C1C]">{errors.socialPlatform}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="lead-status" className="block text-xs font-medium text-[#161816]">
                Lead Status
              </label>
              <select
                id="lead-status"
                value={isAdmin ? status : 'New'}
                disabled={!isAdmin}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E] disabled:opacity-70"
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {!isAdmin && (
                <p className="text-xs text-[#575B56]">
                  Member submissions start with status New; the admin can update progression stages.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="lead-notes" className="block text-xs font-medium text-[#161816]">
                Dining or Event Notes (Optional)
              </label>
              <textarea
                id="lead-notes"
                rows={3}
                maxLength={FIELD_LIMITS.notesMax}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred date, party size, tasting menu interest..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
              />
              {errors.notes && <p className="text-xs text-[#B91C1C]">{errors.notes}</p>}
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]"
              >
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div
                role="status"
                className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#166534] flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Saving Lead...' : 'Save Lead to Database'}
            </button>
          </form>
        </div>
      </div>

      {/* User's own submitted leads */}
      {isAuthenticated && (
        <div className="border-t border-[#E5E3DD] pt-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#161816]">
              Your Submitted Leads
            </h2>
            <div className="flex items-center gap-6 text-xs text-[#575B56] tabular-nums">
              <span>
                Total: <strong className="text-[#161816] font-mono">{myLeads.length}</strong>
              </span>
              <span>
                New:{' '}
                <strong className="text-[#B45309] font-mono">
                  {myLeads.filter((l) => l.status === 'New').length}
                </strong>
              </span>
              <span>
                Booked:{' '}
                <strong className="text-[#15803D] font-mono">
                  {myLeads.filter((l) => l.status === 'Booked').length}
                </strong>
              </span>
            </div>
          </div>
          {myLeads.length === 0 ? (
            <p className="text-sm text-[#575B56]">
              You have not submitted any leads yet. Use the form above to record a guest or event
              lead.
            </p>
          ) : (
            <div className="bg-white border border-[#E5E3DD] rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E3DD] bg-[#F3F2EF]/60 text-xs text-[#575B56]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Name</th>
                    <th className="py-3 px-4 font-medium">Contact</th>
                    <th className="py-3 px-4 font-medium">Social Platform</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3DD]">
                  {myLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAF9F7]">
                      <td className="py-3 px-4 font-medium text-[#161816]">{lead.name}</td>
                      <td className="py-3 px-4 text-xs text-[#575B56]">
                        <div>{lead.email}</div>
                        <div className="font-mono tabular-nums">{lead.phone}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#161816]">{lead.socialPlatform}</td>
                      <td className="py-3 px-4 text-xs font-medium text-[#1B4D3E]">
                        {lead.status}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#575B56] text-right tabular-nums">
                        {formatShortDate(lead.createdAtMs)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
