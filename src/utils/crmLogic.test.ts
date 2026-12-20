import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLeadMetrics,
  filterBlogPosts,
  filterLeads,
  formatAuthUserDisplay,
  getRecentJoinedUsers,
  isAdminEmail,
  RESTAURANT_CONTACT,
  slugifyTitle,
  validateBlogPostInput,
  validateLeadInput,
  validateUserAccountInput,
} from './crmLogic';
import type { BlogPostRecord, LeadRecord, UserAccount } from '../types';

test('isAdminEmail grants admin only to verified designated emails', () => {
  assert.equal(isAdminEmail('howardmagan33@gmail.com', true), true);
  assert.equal(isAdminEmail('HOWARDMAGAN33@GMAIL.COM', true), true);
  assert.equal(isAdminEmail('howardmagan33@gmail.com', false), false);
  assert.equal(isAdminEmail('kgositech@gmail.com', true), true);
  assert.equal(isAdminEmail('guest@example.com', true), false);
  assert.equal(isAdminEmail(null, true), false);
});

test('validateLeadInput rejects invalid name, phone, email, and accepts valid input', () => {
  const invalid = validateLeadInput({
    name: 'A',
    phone: '12',
    email: 'not-an-email',
    socialPlatform: 'Instagram',
    status: 'New',
    notes: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);

  const valid = validateLeadInput({
    name: 'Elena Rostova',
    phone: '+1 (555) 234-8910',
    email: 'elena@example.com',
    socialPlatform: 'Instagram',
    status: 'New',
    notes: 'Interested in Chef tasting table for 6 guests.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateUserAccountInput validates self-managed account fields', () => {
  const invalid = validateUserAccountInput({
    displayName: '   ',
    phone: 'abc',
    preferredPlatform: 'TikTok',
    dietaryNotes: 'No shellfish',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.displayName);
  assert.ok(invalid.errors.phone);

  const valid = validateUserAccountInput({
    displayName: 'Marcus Vance',
    phone: '',
    preferredPlatform: 'TikTok',
    dietaryNotes: 'Vegetarian tasting preference',
  });
  assert.equal(valid.valid, true);
});

test('validateBlogPostInput and slugifyTitle enforce blog constraints', () => {
  assert.equal(slugifyTitle('Winter Hearth & Heirloom Grains!'), 'winter-hearth-heirloom-grains');
  const invalid = validateBlogPostInput({
    title: 'Hi',
    category: 'Seasonal Menu',
    excerpt: 'Too short',
    content: 'Short',
    readTimeMinutes: 0,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.excerpt);
  assert.ok(invalid.errors.content);
  assert.ok(invalid.errors.readTimeMinutes);
});

test('computeLeadMetrics calculates total, new, contacted, and recently joined counts', () => {
  const now = 1_700_000_000_000;
  const leads: LeadRecord[] = [
    {
      id: '1',
      name: 'Alice',
      phone: '555-0101',
      email: 'alice@example.com',
      socialPlatform: 'Instagram',
      status: 'New',
      notes: '',
      createdByUid: 'u1',
      createdAtMs: now - 1000,
      updatedAtMs: now - 1000,
    },
    {
      id: '2',
      name: 'Bob',
      phone: '555-0102',
      email: 'bob@example.com',
      socialPlatform: 'TikTok',
      status: 'Contacted',
      notes: '',
      createdByUid: 'u2',
      createdAtMs: now - 2000,
      updatedAtMs: now - 2000,
    },
    {
      id: '3',
      name: 'Cara',
      phone: '555-0103',
      email: 'cara@example.com',
      socialPlatform: 'Instagram',
      status: 'Booked',
      notes: '',
      createdByUid: 'u3',
      createdAtMs: now - 3000,
      updatedAtMs: now - 3000,
    },
  ];
  const users: UserAccount[] = [
    {
      uid: 'u1',
      displayName: 'Alice',
      email: 'alice@example.com',
      phone: '',
      photoURL: '',
      preferredPlatform: 'Instagram',
      dietaryNotes: '',
      newsletterOptIn: true,
      role: 'member',
      joinedAtMs: now - 3600_000,
      updatedAtMs: now - 3600_000,
    },
    {
      uid: 'u2',
      displayName: 'Old Member',
      email: 'old@example.com',
      phone: '',
      photoURL: '',
      preferredPlatform: 'Facebook',
      dietaryNotes: '',
      newsletterOptIn: false,
      role: 'member',
      joinedAtMs: now - 20 * 24 * 3600_000,
      updatedAtMs: now - 20 * 24 * 3600_000,
    },
  ];

  const metrics = computeLeadMetrics(leads, users, now);
  assert.equal(metrics.totalLeads, 3);
  assert.equal(metrics.newLeads, 1);
  assert.equal(metrics.contactedLeads, 1);
  assert.equal(metrics.bookedLeads, 1);
  assert.equal(metrics.recentJoinedCount, 1);
  assert.equal(metrics.platformCounts.Instagram, 2);

  const recent = getRecentJoinedUsers(users, 1);
  assert.equal(recent[0].uid, 'u1');
});

test('filterLeads and filterBlogPosts match search queries and category/platform filters', () => {
  const leads: LeadRecord[] = [
    {
      id: 'l1',
      name: 'Sophia Chen',
      phone: '555-2040',
      email: 'sophia@domain.com',
      socialPlatform: 'Instagram',
      status: 'New',
      notes: 'Anniversary dinner',
      createdByUid: 'u1',
      createdAtMs: 1000,
      updatedAtMs: 1000,
    },
    {
      id: 'l2',
      name: 'Daniel Brooks',
      phone: '555-3050',
      email: 'dan@domain.com',
      socialPlatform: 'YouTube',
      status: 'Contacted',
      notes: 'Corporate buyout',
      createdByUid: 'u2',
      createdAtMs: 2000,
      updatedAtMs: 2000,
    },
  ];

  assert.equal(filterLeads(leads, { query: 'sophia', status: 'All', platform: 'All' }).length, 1);
  assert.equal(filterLeads(leads, { query: '', status: 'Contacted', platform: 'YouTube' }).length, 1);
  assert.equal(filterLeads(leads, { query: '', status: 'Booked', platform: 'All' }).length, 0);

  const posts: BlogPostRecord[] = [
    {
      id: 'p1',
      title: 'Winter Hearth Harvest',
      slug: 'winter-hearth-harvest',
      category: 'Seasonal Menu',
      excerpt: 'Root vegetables roasted over white oak.',
      content: 'Full story about winter root vegetables and hearth cooking.',
      coverImage: '',
      authorName: 'Chef Emily',
      authorUid: 'admin',
      readTimeMinutes: 4,
      featured: true,
      published: true,
      createdAtMs: 1000,
      updatedAtMs: 1000,
    },
  ];

  assert.equal(filterBlogPosts(posts, { query: 'hearth', category: 'Seasonal Menu' }).length, 1);
  assert.equal(filterBlogPosts(posts, { query: 'hearth', category: 'Bakery' }).length, 0);
});

test('RESTAURANT_CONTACT matches Emily Restaurant Pretoria contact details', () => {
  assert.equal(RESTAURANT_CONTACT.location, 'Pigeon Street, Menlo Park, Pretoria');
  assert.equal(RESTAURANT_CONTACT.phoneDisplay, '0601375180');
  assert.equal(RESTAURANT_CONTACT.email, 'emilyrestaurant@gmail.com');
  assert.ok(RESTAURANT_CONTACT.whatsappHref.includes('27601375180'));
});

test('formatAuthUserDisplay resolves display name, email fallback, and initials', () => {
  const full = formatAuthUserDisplay({
    displayName: 'Howard Magan',
    email: 'howardmagan33@gmail.com',
  });
  assert.equal(full.primaryLabel, 'Howard Magan');
  assert.equal(full.secondaryLabel, 'howardmagan33@gmail.com');
  assert.equal(full.initials, 'HM');

  const emailOnly = formatAuthUserDisplay({
    displayName: '',
    email: 'kgositech@gmail.com',
  });
  assert.equal(emailOnly.primaryLabel, 'kgositech');
  assert.equal(emailOnly.secondaryLabel, 'kgositech@gmail.com');
  assert.equal(emailOnly.initials, 'KG');

  const anonymousFallback = formatAuthUserDisplay({});
  assert.equal(anonymousFallback.primaryLabel, 'Signed In Member');
  assert.equal(anonymousFallback.initials, 'SI');
});
