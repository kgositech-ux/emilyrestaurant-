export type SocialPlatform =
  | 'Instagram'
  | 'Facebook'
  | 'TikTok'
  | 'X'
  | 'YouTube'
  | 'Google Search'
  | 'Direct';

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Booked';

export type BlogCategory =
  | 'Seasonal Menu'
  | "Chef's Notes"
  | 'Wine & Cellar'
  | 'Private Events'
  | 'Bakery';

export type UserRole = 'member' | 'admin';

export type AppSection = 'blog' | 'leads' | 'chat' | 'account' | 'admin';

export interface UserAccount {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  photoURL: string;
  preferredPlatform: SocialPlatform;
  dietaryNotes: string;
  newsletterOptIn: boolean;
  role: UserRole;
  joinedAtMs: number;
  updatedAtMs: number;
}

export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  socialPlatform: SocialPlatform;
  status: LeadStatus;
  notes: string;
  createdByUid: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface BlogPostRecord {
  id: string;
  title: string;
  slug: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  authorUid: string;
  readTimeMinutes: number;
  featured: boolean;
  published: boolean;
  createdAtMs: number;
  updatedAtMs: number;
  isSeed?: boolean;
}

export interface ChatThreadRecord {
  id: string;
  userUid: string;
  userName: string;
  userEmail: string;
  subject: string;
  lastMessage: string;
  status: 'Open' | 'Resolved';
  unreadByAdmin: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ChatMessageRecord {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: 'guest' | 'admin';
  body: string;
  createdAtMs: number;
}

export interface SocialChannel {
  id: SocialPlatform;
  name: string;
  handle: string;
  url: string;
  tagline: string;
}
