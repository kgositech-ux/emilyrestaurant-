import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAnalyticsReport,
  formatAnalyticsReportCsv,
  isWithinAnalyticsRange,
} from './analyticsLogic';
import type {
  BlogPostRecord,
  ChatThreadRecord,
  LeadRecord,
  UserAccount,
} from '../types';

const NOW = 1_750_000_000_000;
const DAY_MS = 24 * 60 * 60 * 1000;

test('isWithinAnalyticsRange scopes records accurately', () => {
  assert.equal(isWithinAnalyticsRange(NOW - 2 * DAY_MS, '7d', NOW), true);
  assert.equal(isWithinAnalyticsRange(NOW - 10 * DAY_MS, '7d', NOW), false);
  assert.equal(isWithinAnalyticsRange(NOW - 10 * DAY_MS, '30d', NOW), true);
  assert.equal(isWithinAnalyticsRange(NOW - 120 * DAY_MS, '90d', NOW), false);
  assert.equal(isWithinAnalyticsRange(NOW - 400 * DAY_MS, 'all', NOW), true);
});

test('buildAnalyticsReport computes funnel, conversion rates, social attribution, and CSV', () => {
  const leads: LeadRecord[] = [
    {
      id: 'l1',
      name: 'Maya',
      phone: '555-1001',
      email: 'maya@example.com',
      socialPlatform: 'Instagram',
      status: 'Booked',
      notes: '',
      createdByUid: 'u1',
      createdAtMs: NOW - 1 * DAY_MS,
      updatedAtMs: NOW - 1 * DAY_MS,
    },
    {
      id: 'l2',
      name: 'Leo',
      phone: '555-1002',
      email: 'leo@example.com',
      socialPlatform: 'Instagram',
      status: 'Contacted',
      notes: '',
      createdByUid: 'u1',
      createdAtMs: NOW - 2 * DAY_MS,
      updatedAtMs: NOW - 2 * DAY_MS,
    },
    {
      id: 'l3',
      name: 'Nora',
      phone: '555-1003',
      email: 'nora@example.com',
      socialPlatform: 'TikTok',
      status: 'New',
      notes: '',
      createdByUid: 'u2',
      createdAtMs: NOW - 3 * DAY_MS,
      updatedAtMs: NOW - 3 * DAY_MS,
    },
    {
      id: 'l4',
      name: 'Old Lead',
      phone: '555-1004',
      email: 'old@example.com',
      socialPlatform: 'Facebook',
      status: 'Booked',
      notes: '',
      createdByUid: 'u2',
      createdAtMs: NOW - 45 * DAY_MS,
      updatedAtMs: NOW - 45 * DAY_MS,
    },
  ];

  const users: UserAccount[] = [
    {
      uid: 'u1',
      displayName: 'Maya',
      email: 'maya@example.com',
      phone: '',
      photoURL: '',
      preferredPlatform: 'Instagram',
      dietaryNotes: '',
      newsletterOptIn: true,
      role: 'member',
      joinedAtMs: NOW - 1 * DAY_MS,
      updatedAtMs: NOW - 1 * DAY_MS,
    },
  ];

  const threads: ChatThreadRecord[] = [
    {
      id: 't1',
      userUid: 'u1',
      userName: 'Maya',
      userEmail: 'maya@example.com',
      subject: 'Private table',
      lastMessage: 'Thank you!',
      status: 'Open',
      unreadByAdmin: true,
      createdAtMs: NOW - 1 * DAY_MS,
      updatedAtMs: NOW - 1 * DAY_MS,
    },
  ];

  const posts: BlogPostRecord[] = [
    {
      id: 'p1',
      title: 'Hearth Notes',
      slug: 'hearth-notes',
      category: 'Seasonal Menu',
      excerpt: 'Seasonal hearth dishes.',
      content: 'Long editorial body about seasonal hearth cooking.',
      coverImage: '',
      authorName: 'Chef Emily',
      authorUid: 'admin',
      readTimeMinutes: 5,
      featured: true,
      published: true,
      createdAtMs: NOW - 5 * DAY_MS,
      updatedAtMs: NOW - 5 * DAY_MS,
    },
  ];

  const report7d = buildAnalyticsReport({
    leads,
    users,
    threads,
    posts,
    range: '7d',
    nowMs: NOW,
  });

  assert.equal(report7d.summary.totalLeads, 3);
  assert.equal(report7d.summary.newLeads, 1);
  assert.equal(report7d.summary.contactedLeads, 1);
  assert.equal(report7d.summary.bookedLeads, 1);
  assert.equal(report7d.summary.bookedConversionPct, 33.3);
  assert.equal(report7d.summary.contactedRatePct, 66.7);
  assert.equal(report7d.summary.newMembersCount, 1);
  assert.equal(report7d.summary.openThreadsCount, 1);
  assert.equal(report7d.summary.unreadThreadsCount, 1);
  assert.equal(report7d.platformPerformance[0].platform, 'Instagram');
  assert.equal(report7d.platformPerformance[0].leadsCount, 2);
  assert.equal(report7d.platformPerformance[0].bookingRatePct, 50);
  assert.equal(report7d.dailySeries.length, 7);

  const csv = formatAnalyticsReportCsv(report7d);
  assert.match(csv, /Emily Restaurant Analytics Report \(7D\)/);
  assert.match(csv, /"Instagram","2","66.7","1","50"/);
});
