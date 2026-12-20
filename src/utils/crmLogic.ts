import type {
  BlogCategory,
  BlogPostRecord,
  LeadRecord,
  LeadStatus,
  SocialChannel,
  SocialPlatform,
  UserAccount,
} from '../types';

export const PRIMARY_ADMIN_EMAIL = 'howardmagan33@gmail.com';
export const BOOTSTRAP_ADMIN_EMAILS = [
  'howardmagan33@gmail.com',
  'kgositech@gmail.com',
] as const;

export const SOCIAL_PLATFORMS: readonly SocialPlatform[] = [
  'Instagram',
  'Facebook',
  'TikTok',
  'X',
  'YouTube',
  'Google Search',
  'Direct',
] as const;

export const LEAD_STATUSES: readonly LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Booked',
] as const;

export const BLOG_CATEGORIES: readonly ('All' | BlogCategory)[] = [
  'All',
  'Seasonal Menu',
  "Chef's Notes",
  'Wine & Cellar',
  'Private Events',
  'Bakery',
] as const;

export const SOCIAL_CHANNELS: readonly SocialChannel[] = [
  {
    id: 'Instagram',
    name: 'Instagram',
    handle: '@emilyrestaurant',
    url: 'https://www.instagram.com/',
    tagline: 'Daily plating, hearth dispatches & cellar pours',
  },
  {
    id: 'Facebook',
    name: 'Facebook',
    handle: 'Emily Restaurant',
    url: 'https://www.facebook.com/',
    tagline: 'Community suppers, weekend brunches & events',
  },
  {
    id: 'TikTok',
    name: 'TikTok',
    handle: '@emilykitchen',
    url: 'https://www.tiktok.com/',
    tagline: '60-second prep reels & pastry lamination',
  },
  {
    id: 'X',
    name: 'X',
    handle: '@emilydining',
    url: 'https://x.com/',
    tagline: 'Last-minute tasting table releases & cellar drops',
  },
  {
    id: 'YouTube',
    name: 'YouTube',
    handle: 'Emily Culinary Studio',
    url: 'https://www.youtube.com/',
    tagline: 'Long-form chef conversations & harvest films',
  },
] as const;

export const RESTAURANT_CONTACT = {
  location: 'Pigeon Street, Menlo Park, Pretoria',
  phoneDisplay: '0601375180',
  phoneHref: 'tel:+27601375180',
  whatsappHref: 'https://wa.me/27601375180',
  email: 'emilyrestaurant@gmail.com',
  emailHref: 'mailto:emilyrestaurant@gmail.com',
  hours: 'Open Wednesday – Sunday · 12:00 PM – 10:30 PM',
} as const;

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const PHONE_REGEX = /^[+0-9()\-\s]{5,30}$/;
export const SLUG_REGEX = /^[a-z0-9\-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

export const FIELD_LIMITS = {
  leadNameMin: 2,
  leadNameMax: 120,
  phoneMin: 5,
  phoneMax: 30,
  emailMin: 5,
  emailMax: 254,
  notesMax: 500,
  displayNameMin: 1,
  displayNameMax: 120,
  dietaryNotesMax: 300,
  postTitleMin: 3,
  postTitleMax: 160,
  postSlugMin: 3,
  postSlugMax: 120,
  postExcerptMin: 10,
  postExcerptMax: 400,
  postContentMin: 20,
  postContentMax: 12000,
  chatBodyMin: 1,
  chatBodyMax: 1000,
  chatSubjectMin: 1,
  chatSubjectMax: 160,
} as const;

export function isAdminEmail(
  email?: string | null,
  emailVerified?: boolean | null
): boolean {
  if (!email || !emailVerified) return false;
  const normalized = email.trim().toLowerCase();
  return (BOOTSTRAP_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export interface LeadFormInput {
  name: string;
  phone: string;
  email: string;
  socialPlatform: SocialPlatform;
  status: LeadStatus;
  notes: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateLeadInput(input: LeadFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const notes = input.notes.trim();

  if (name.length < FIELD_LIMITS.leadNameMin || name.length > FIELD_LIMITS.leadNameMax) {
    errors.name = `Full name must be between ${FIELD_LIMITS.leadNameMin} and ${FIELD_LIMITS.leadNameMax} characters.`;
  }

  if (
    phone.length < FIELD_LIMITS.phoneMin ||
    phone.length > FIELD_LIMITS.phoneMax ||
    !PHONE_REGEX.test(phone)
  ) {
    errors.phone = 'Enter a valid phone number (5–30 digits, spaces, +, -, or parentheses).';
  }

  if (
    email.length < FIELD_LIMITS.emailMin ||
    email.length > FIELD_LIMITS.emailMax ||
    !EMAIL_REGEX.test(email)
  ) {
    errors.email = 'Enter a valid email address.';
  }

  if (!SOCIAL_PLATFORMS.includes(input.socialPlatform)) {
    errors.socialPlatform = 'Select the platform where the guest discovered Emily Restaurant.';
  }

  if (!LEAD_STATUSES.includes(input.status)) {
    errors.status = 'Select a valid lead status.';
  }

  if (notes.length > FIELD_LIMITS.notesMax) {
    errors.notes = `Notes must not exceed ${FIELD_LIMITS.notesMax} characters.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface UserAccountFormInput {
  displayName: string;
  phone: string;
  preferredPlatform: SocialPlatform;
  dietaryNotes: string;
}

export function validateUserAccountInput(input: UserAccountFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  const displayName = input.displayName.trim();
  const phone = input.phone.trim();
  const dietaryNotes = input.dietaryNotes.trim();

  if (
    displayName.length < FIELD_LIMITS.displayNameMin ||
    displayName.length > FIELD_LIMITS.displayNameMax
  ) {
    errors.displayName = `Display name must be between 1 and ${FIELD_LIMITS.displayNameMax} characters.`;
  }

  if (phone.length > 0 && (!PHONE_REGEX.test(phone) || phone.length > FIELD_LIMITS.phoneMax)) {
    errors.phone = 'Phone number must be 5–30 valid phone characters, or left blank.';
  }

  if (!SOCIAL_PLATFORMS.includes(input.preferredPlatform)) {
    errors.preferredPlatform = 'Select a valid social discovery platform.';
  }

  if (dietaryNotes.length > FIELD_LIMITS.dietaryNotesMax) {
    errors.dietaryNotes = `Dietary notes must be ${FIELD_LIMITS.dietaryNotesMax} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface BlogPostFormInput {
  title: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  readTimeMinutes: number;
}

export function slugifyTitle(title: string): string {
  const cleaned = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (cleaned.length >= FIELD_LIMITS.postSlugMin) {
    return cleaned.slice(0, FIELD_LIMITS.postSlugMax);
  }
  return `emily-story-${Date.now().toString(36)}`.slice(0, FIELD_LIMITS.postSlugMax);
}

export function validateBlogPostInput(input: BlogPostFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();

  if (title.length < FIELD_LIMITS.postTitleMin || title.length > FIELD_LIMITS.postTitleMax) {
    errors.title = `Title must be between ${FIELD_LIMITS.postTitleMin} and ${FIELD_LIMITS.postTitleMax} characters.`;
  }

  if (excerpt.length < FIELD_LIMITS.postExcerptMin || excerpt.length > FIELD_LIMITS.postExcerptMax) {
    errors.excerpt = `Excerpt must be between ${FIELD_LIMITS.postExcerptMin} and ${FIELD_LIMITS.postExcerptMax} characters.`;
  }

  if (content.length < FIELD_LIMITS.postContentMin || content.length > FIELD_LIMITS.postContentMax) {
    errors.content = `Article body must be between ${FIELD_LIMITS.postContentMin} and ${FIELD_LIMITS.postContentMax} characters.`;
  }

  if (!Number.isFinite(input.readTimeMinutes) || input.readTimeMinutes < 1 || input.readTimeMinutes > 60) {
    errors.readTimeMinutes = 'Read time must be between 1 and 60 minutes.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface LeadMetricsSummary {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  qualifiedLeads: number;
  bookedLeads: number;
  recentJoinedCount: number;
  platformCounts: Record<SocialPlatform, number>;
}

export function computeLeadMetrics(
  leads: readonly LeadRecord[],
  users: readonly UserAccount[],
  nowMs: number = Date.now()
): LeadMetricsSummary {
  const platformCounts: Record<SocialPlatform, number> = {
    Instagram: 0,
    Facebook: 0,
    TikTok: 0,
    X: 0,
    YouTube: 0,
    'Google Search': 0,
    Direct: 0,
  };

  let newLeads = 0;
  let contactedLeads = 0;
  let qualifiedLeads = 0;
  let bookedLeads = 0;

  for (const lead of leads) {
    if (lead.status === 'New') newLeads += 1;
    else if (lead.status === 'Contacted') contactedLeads += 1;
    else if (lead.status === 'Qualified') qualifiedLeads += 1;
    else if (lead.status === 'Booked') bookedLeads += 1;

    if (lead.socialPlatform in platformCounts) {
      platformCounts[lead.socialPlatform] += 1;
    }
  }

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const recentJoinedCount = users.filter((u) => nowMs - u.joinedAtMs <= sevenDaysMs).length;

  return {
    totalLeads: leads.length,
    newLeads,
    contactedLeads,
    qualifiedLeads,
    bookedLeads,
    recentJoinedCount: recentJoinedCount > 0 ? recentJoinedCount : users.length,
    platformCounts,
  };
}

export function filterLeads(
  leads: readonly LeadRecord[],
  filters: {
    query: string;
    status: 'All' | LeadStatus;
    platform: 'All' | SocialPlatform;
  }
): LeadRecord[] {
  const q = filters.query.trim().toLowerCase();
  return leads.filter((lead) => {
    if (filters.status !== 'All' && lead.status !== filters.status) {
      return false;
    }
    if (filters.platform !== 'All' && lead.socialPlatform !== filters.platform) {
      return false;
    }
    if (!q) return true;
    return (
      lead.name.toLowerCase().includes(q) ||
      lead.email.toLowerCase().includes(q) ||
      lead.phone.toLowerCase().includes(q) ||
      lead.socialPlatform.toLowerCase().includes(q) ||
      lead.status.toLowerCase().includes(q) ||
      lead.notes.toLowerCase().includes(q)
    );
  });
}

export function filterBlogPosts(
  posts: readonly BlogPostRecord[],
  filters: {
    query: string;
    category: 'All' | BlogCategory;
  }
): BlogPostRecord[] {
  const q = filters.query.trim().toLowerCase();
  return posts.filter((post) => {
    if (filters.category !== 'All' && post.category !== filters.category) {
      return false;
    }
    if (!q) return true;
    return (
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      post.authorName.toLowerCase().includes(q)
    );
  });
}

export function getRecentJoinedUsers(
  users: readonly UserAccount[],
  limitCount: number = 6
): UserAccount[] {
  return [...users]
    .sort((a, b) => b.joinedAtMs - a.joinedAtMs)
    .slice(0, limitCount);
}

export function formatRelativeDate(ms: number, nowMs: number = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatAuthUserDisplay(input: {
  displayName?: string | null;
  email?: string | null;
}): {
  primaryLabel: string;
  secondaryLabel: string;
  initials: string;
} {
  const trimmedName = (input.displayName || '').trim();
  const trimmedEmail = (input.email || '').trim();
  const emailHandle = trimmedEmail ? trimmedEmail.split('@')[0] : '';
  const primaryLabel = trimmedName || emailHandle || 'Signed In Member';
  const secondaryLabel = trimmedEmail || 'Authenticated Account';

  const parts = primaryLabel.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : primaryLabel.slice(0, 2).toUpperCase();

  return {
    primaryLabel,
    secondaryLabel,
    initials: initials || 'ER',
  };
}
