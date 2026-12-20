import React, { useMemo, useState } from 'react';
import {
  Download,
  FilePlus2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  BlogCategory,
  BlogPostRecord,
  ChatThreadRecord,
  LeadRecord,
  LeadStatus,
  SocialPlatform,
  UserAccount,
} from '../types';
import { AnalyticsReportPanel } from './AnalyticsReportPanel';
import {
  BLOG_CATEGORIES,
  FIELD_LIMITS,
  LEAD_STATUSES,
  PRIMARY_ADMIN_EMAIL,
  SOCIAL_PLATFORMS,
  computeLeadMetrics,
  filterLeads,
  formatRelativeDate,
  formatShortDate,
  getRecentJoinedUsers,
  validateBlogPostInput,
  validateLeadInput,
} from '../utils/crmLogic';

interface AdminDashboardSectionProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  currentEmail: string | null;
  leads: LeadRecord[];
  users: UserAccount[];
  threads: ChatThreadRecord[];
  posts: BlogPostRecord[];
  loading: boolean;
  onSignIn: () => void;
  onAddLead: (input: {
    name: string;
    phone: string;
    email: string;
    socialPlatform: SocialPlatform;
    status: LeadStatus;
    notes: string;
  }) => Promise<void>;
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  onDeleteLead: (leadId: string) => Promise<void>;
  onCreatePost: (input: {
    title: string;
    category: BlogCategory;
    excerpt: string;
    content: string;
    readTimeMinutes: number;
    featured: boolean;
  }) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onSeedPosts: () => Promise<void>;
}

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  isAuthenticated,
  isAdmin,
  currentEmail,
  leads,
  users,
  threads,
  posts,
  loading,
  onSignIn,
  onAddLead,
  onUpdateLeadStatus,
  onDeleteLead,
  onCreatePost,
  onDeletePost,
  onSeedPosts,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'leads' | 'joined' | 'journal'>('analytics');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [platformFilter, setPlatformFilter] = useState<'All' | SocialPlatform>('All');
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);
  const [showQuickLeadForm, setShowQuickLeadForm] = useState(false);

  // Quick Add Lead state
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPlatform, setLeadPlatform] = useState<SocialPlatform>('Instagram');
  const [leadStatus, setLeadStatus] = useState<LeadStatus>('New');
  const [leadNotes, setLeadNotes] = useState('');
  const [leadFormErrors, setLeadFormErrors] = useState<Record<string, string>>({});
  const [savingLead, setSavingLead] = useState(false);

  // New Blog Post state
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState<BlogCategory>('Seasonal Menu');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postReadTime, setPostReadTime] = useState(4);
  const [postFeatured, setPostFeatured] = useState(false);
  const [postErrors, setPostErrors] = useState<Record<string, string>>({});
  const [savingPost, setSavingPost] = useState(false);
  const [seedingPosts, setSeedingPosts] = useState(false);

  const metrics = useMemo(() => computeLeadMetrics(leads, users), [leads, users]);
  const filteredLeads = useMemo(
    () =>
      filterLeads(leads, {
        query: searchQuery,
        status: statusFilter,
        platform: platformFilter,
      }),
    [leads, searchQuery, statusFilter, platformFilter]
  );
  const recentUsers = useMemo(() => getRecentJoinedUsers(users, 12), [users]);

  if (!isAuthenticated || !isAdmin) {
    return (
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-white border border-[#E5E3DD] rounded-xl p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h1 className="font-editorial text-3xl font-semibold text-[#161816]">
              Admin Database Management
            </h1>
            <p className="text-sm text-[#575B56] leading-relaxed">
              Full lead analytics, status management, member directory, and editorial publishing are
              restricted to administrator <span className="font-medium text-[#161816]">{PRIMARY_ADMIN_EMAIL}</span>.
            </p>
            {isAuthenticated && currentEmail && (
              <p className="text-xs text-[#8A8E88]">
                Currently signed in as {currentEmail}. Switch to the admin Google account to
                manage all database records.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
          >
            {isAuthenticated ? 'Switch Google Account' : 'Sign In as Admin'}
          </button>
        </div>
      </section>
    );
  }

  const handleQuickLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadInput({
      name: leadName,
      phone: leadPhone,
      email: leadEmail,
      socialPlatform: leadPlatform,
      status: leadStatus,
      notes: leadNotes,
    });
    if (!validation.valid) {
      setLeadFormErrors(validation.errors);
      return;
    }
    setLeadFormErrors({});
    setSavingLead(true);
    try {
      await onAddLead({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim(),
        socialPlatform: leadPlatform,
        status: leadStatus,
        notes: leadNotes.trim(),
      });
      setLeadName('');
      setLeadPhone('');
      setLeadEmail('');
      setLeadNotes('');
      setLeadStatus('New');
      setShowQuickLeadForm(false);
    } finally {
      setSavingLead(false);
    }
  };

  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBlogPostInput({
      title: postTitle,
      category: postCategory,
      excerpt: postExcerpt,
      content: postContent,
      readTimeMinutes: postReadTime,
    });
    if (!validation.valid) {
      setPostErrors(validation.errors);
      return;
    }
    setPostErrors({});
    setSavingPost(true);
    try {
      await onCreatePost({
        title: postTitle.trim(),
        category: postCategory,
        excerpt: postExcerpt.trim(),
        content: postContent.trim(),
        readTimeMinutes: postReadTime,
        featured: postFeatured,
      });
      setPostTitle('');
      setPostExcerpt('');
      setPostContent('');
      setPostReadTime(4);
      setPostFeatured(false);
    } finally {
      setSavingPost(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['Name', 'Phone', 'Email', 'Social Platform', 'Status', 'Notes', 'Created'];
    const rows = filteredLeads.map((l) => [
      l.name,
      l.phone,
      l.email,
      l.socialPlatform,
      l.status,
      l.notes.replace(/"/g, '""'),
      new Date(l.createdAtMs).toISOString(),
    ]);
    const csv = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c)}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'emily-restaurant-leads.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E3DD] pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1B4D3E]">
            Database Administration · {PRIMARY_ADMIN_EMAIL}
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#161816]">
            Emily Restaurant Leads &amp; Members
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowQuickLeadForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {showQuickLeadForm ? 'Close Lead Form' : 'Add Lead'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-white text-[#161816] border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E3DD] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#575B56]">Total Leads</p>
          <p className="text-3xl font-semibold text-[#161816] font-mono tabular-nums">
            {metrics.totalLeads}
          </p>
          <p className="text-xs text-[#575B56]">All Cloud Firestore records</p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#575B56]">New Leads</p>
          <p className="text-3xl font-semibold text-[#B45309] font-mono tabular-nums">
            {metrics.newLeads}
          </p>
          <p className="text-xs text-[#575B56]">Awaiting first outreach</p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#575B56]">Contacted Leads</p>
          <p className="text-3xl font-semibold text-[#0369A1] font-mono tabular-nums">
            {metrics.contactedLeads}
          </p>
          <p className="text-xs text-[#575B56]">
            +{metrics.qualifiedLeads + metrics.bookedLeads} qualified or booked
          </p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#575B56]">Who Just Joined</p>
          <p className="text-3xl font-semibold text-[#1B4D3E] font-mono tabular-nums">
            {metrics.recentJoinedCount}
          </p>
          <p className="text-xs text-[#575B56]">
            {users.length} total registered accounts
          </p>
        </div>
      </div>

      {/* Optional Quick Lead Creation Form */}
      {showQuickLeadForm && (
        <form
          onSubmit={handleQuickLeadSubmit}
          noValidate
          className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-[#161816]">Create New Lead Record</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label htmlFor="admin-lead-name" className="block text-xs font-medium text-[#161816]">
                Name
              </label>
              <input
                id="admin-lead-name"
                type="text"
                maxLength={FIELD_LIMITS.leadNameMax}
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Guest Name"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              />
              {leadFormErrors.name && (
                <p className="text-[11px] text-[#B91C1C]">{leadFormErrors.name}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-lead-phone" className="block text-xs font-medium text-[#161816]">
                Phone
              </label>
              <input
                id="admin-lead-phone"
                type="tel"
                maxLength={FIELD_LIMITS.phoneMax}
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder="+1 555 234 8910"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              />
              {leadFormErrors.phone && (
                <p className="text-[11px] text-[#B91C1C]">{leadFormErrors.phone}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-lead-email" className="block text-xs font-medium text-[#161816]">
                Email
              </label>
              <input
                id="admin-lead-email"
                type="email"
                maxLength={FIELD_LIMITS.emailMax}
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="guest@example.com"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              />
              {leadFormErrors.email && (
                <p className="text-[11px] text-[#B91C1C]">{leadFormErrors.email}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="admin-lead-platform"
                className="block text-xs font-medium text-[#161816]"
              >
                Social Platform
              </label>
              <select
                id="admin-lead-platform"
                value={leadPlatform}
                onChange={(e) => setLeadPlatform(e.target.value as SocialPlatform)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-lead-status" className="block text-xs font-medium text-[#161816]">
                Status
              </label>
              <select
                id="admin-lead-status"
                value={leadStatus}
                onChange={(e) => setLeadStatus(e.target.value as LeadStatus)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <input
              type="text"
              aria-label="Lead notes"
              maxLength={FIELD_LIMITS.notesMax}
              value={leadNotes}
              onChange={(e) => setLeadNotes(e.target.value)}
              placeholder="Optional notes (table size, tasting interest...)"
              className="w-full sm:flex-1 px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
            />
            <button
              type="submit"
              disabled={savingLead}
              className="px-5 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] cursor-pointer"
            >
              {savingLead ? 'Saving...' : 'Save Lead'}
            </button>
          </div>
        </form>
      )}

      {/* Segmented Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[#F3F2EF] p-1 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-white text-[#161816] shadow-xs'
              : 'text-[#575B56] hover:text-[#161816]'
          }`}
        >
          Analytics &amp; Reporting
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('leads')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'leads'
              ? 'bg-white text-[#161816] shadow-xs'
              : 'text-[#575B56] hover:text-[#161816]'
          }`}
        >
          Leads Database ({leads.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('joined')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'joined'
              ? 'bg-white text-[#161816] shadow-xs'
              : 'text-[#575B56] hover:text-[#161816]'
          }`}
        >
          Who Just Joined ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('journal')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'journal'
              ? 'bg-white text-[#161816] shadow-xs'
              : 'text-[#575B56] hover:text-[#161816]'
          }`}
        >
          Blog Manager ({posts.length})
        </button>
      </div>

      {/* Tab 0: Analytics & Reporting */}
      {activeTab === 'analytics' && (
        <AnalyticsReportPanel
          leads={leads}
          users={users}
          threads={threads}
          posts={posts}
        />
      )}

      {/* Tab 1: Leads Database */}
      {activeTab === 'leads' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#575B56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="admin-lead-search" className="sr-only">
                Search leads by name, email, phone, or notes
              </label>
              <input
                id="admin-lead-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads by name, email, phone, notes..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="filter-lead-status" className="sr-only">
                Filter by status
              </label>
              <select
                id="filter-lead-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | LeadStatus)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E5E3DD] rounded-lg"
              >
                <option value="All">All Statuses</option>
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    Status: {st}
                  </option>
                ))}
              </select>

              <label htmlFor="filter-lead-platform" className="sr-only">
                Filter by social platform
              </label>
              <select
                id="filter-lead-platform"
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value as 'All' | SocialPlatform)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E5E3DD] rounded-lg"
              >
                <option value="All">All Platforms</option>
                {SOCIAL_PLATFORMS.map((pl) => (
                  <option key={pl} value={pl}>
                    Source: {pl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white border border-[#E5E3DD] rounded-xl overflow-x-auto">
            {loading && leads.length === 0 ? (
              <div className="p-8 text-sm text-[#575B56]">Loading lead records...</div>
            ) : filteredLeads.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-medium text-[#161816]">No matching lead records</p>
                <p className="text-xs text-[#575B56]">
                  Adjust your search/filters or click &quot;Add Lead&quot; to record a new guest
                  inquiry.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E3DD] bg-[#F3F2EF]/60 text-xs text-[#575B56]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Lead Name</th>
                    <th className="py-3 px-4 font-medium">Phone &amp; Email</th>
                    <th className="py-3 px-4 font-medium">Found Us On</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Added</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3DD]">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAF9F7]">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#161816]">{lead.name}</div>
                        {lead.notes && (
                          <div className="text-xs text-[#575B56] max-w-xs truncate">
                            {lead.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#575B56]">
                        <div className="font-mono tabular-nums text-[#161816]">{lead.phone}</div>
                        <div>{lead.email}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#161816]">{lead.socialPlatform}</td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Status for ${lead.name}`}
                          value={lead.status}
                          onChange={(e) =>
                            onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)
                          }
                          className="px-2.5 py-1 text-xs font-medium bg-[#FAF9F7] border border-[#E5E3DD] rounded-md"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#575B56] tabular-nums whitespace-nowrap">
                        {formatShortDate(lead.createdAtMs)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {confirmDeleteLeadId === lead.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteLead(lead.id);
                                setConfirmDeleteLeadId(null);
                              }}
                              className="text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteLeadId(null)}
                              className="text-xs text-[#575B56] hover:underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete lead ${lead.name}`}
                            onClick={() => setConfirmDeleteLeadId(lead.id)}
                            className="p-1.5 text-[#575B56] hover:text-[#B91C1C] rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Who Just Joined */}
      {activeTab === 'joined' && (
        <div className="bg-white border border-[#E5E3DD] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E3DD] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#161816]">Recently Joined Accounts</h2>
            </div>
            <span className="text-xs text-[#575B56] tabular-nums">{users.length} total</span>
          </div>
          {recentUsers.length === 0 ? (
            <div className="p-8 text-sm text-[#575B56]">No member accounts registered yet.</div>
          ) : (
            <div className="divide-y divide-[#E5E3DD]">
              {recentUsers.map((member) => (
                <div
                  key={member.uid}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-medium text-[#161816]">{member.displayName}</p>
                    <p className="text-xs text-[#575B56]">
                      {member.email}
                      {member.phone ? ` · ${member.phone}` : ''} · Found via{' '}
                      {member.preferredPlatform}
                    </p>
                  </div>
                  <div className="text-xs text-[#575B56] tabular-nums">
                    Joined {formatRelativeDate(member.joinedAtMs)} ({member.role})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Blog Editorial Manager */}
      {activeTab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreatePostSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#161816]">Publish Journal Article</h2>
              <button
                type="button"
                disabled={seedingPosts}
                onClick={async () => {
                  setSeedingPosts(true);
                  try {
                    await onSeedPosts();
                  } finally {
                    setSeedingPosts(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4D3E] hover:underline cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                {seedingPosts ? 'Syncing...' : 'Sync Starter Stories to Firestore'}
              </button>
            </div>

            <div className="space-y-1">
              <label htmlFor="post-title" className="block text-xs font-medium text-[#161816]">
                Headline
              </label>
              <input
                id="post-title"
                type="text"
                maxLength={FIELD_LIMITS.postTitleMax}
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Spring Foraging & Wild Garlic Menu"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              />
              {postErrors.title && <p className="text-xs text-[#B91C1C]">{postErrors.title}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="post-category" className="block text-xs font-medium text-[#161816]">
                  Category
                </label>
                <select
                  id="post-category"
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value as BlogCategory)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
                >
                  {BLOG_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="post-read-time" className="block text-xs font-medium text-[#161816]">
                  Read Time (Minutes)
                </label>
                <input
                  id="post-read-time"
                  type="number"
                  min={1}
                  max={60}
                  value={postReadTime}
                  onChange={(e) => setPostReadTime(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg tabular-nums"
                />
                {postErrors.readTimeMinutes && (
                  <p className="text-xs text-[#B91C1C]">{postErrors.readTimeMinutes}</p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="post-excerpt" className="block text-xs font-medium text-[#161816]">
                Summary Excerpt
              </label>
              <textarea
                id="post-excerpt"
                rows={2}
                maxLength={FIELD_LIMITS.postExcerptMax}
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              />
              {postErrors.excerpt && (
                <p className="text-xs text-[#B91C1C]">{postErrors.excerpt}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="post-content" className="block text-xs font-medium text-[#161816]">
                Article Body
              </label>
              <textarea
                id="post-content"
                rows={5}
                maxLength={FIELD_LIMITS.postContentMax}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg"
              />
              {postErrors.content && (
                <p className="text-xs text-[#B91C1C]">{postErrors.content}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#161816] cursor-pointer">
              <input
                type="checkbox"
                checked={postFeatured}
                onChange={(e) => setPostFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#1B4D3E]"
              />
              <span>Feature at top of Culinary Journal</span>
            </label>

            <button
              type="submit"
              disabled={savingPost}
              className="px-5 py-2.5 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] cursor-pointer"
            >
              {savingPost ? 'Publishing...' : 'Publish to Firestore'}
            </button>
          </form>

          <div className="lg:col-span-5 bg-white border border-[#E5E3DD] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E3DD]">
              <h2 className="text-sm font-semibold text-[#161816]">Published Articles</h2>
            </div>
            <div className="divide-y divide-[#E5E3DD]">
              {posts.map((post) => (
                <div key={post.id} className="px-5 py-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-medium text-[#161816] truncate">{post.title}</p>
                    <p className="text-xs text-[#575B56]">
                      {post.category} · {post.isSeed ? 'Starter Story' : 'Firestore Record'}
                    </p>
                  </div>
                  {!post.isSeed && (
                    <button
                      type="button"
                      aria-label={`Delete post ${post.title}`}
                      onClick={() => onDeletePost(post.id)}
                      className="p-1.5 text-[#575B56] hover:text-[#B91C1C] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
