import type {
  BlogCategory,
  BlogPostRecord,
  ChatThreadRecord,
  LeadRecord,
  LeadStatus,
  SocialPlatform,
  UserAccount,
} from '../types';
import { BLOG_CATEGORIES, LEAD_STATUSES, SOCIAL_PLATFORMS } from './crmLogic';

export type AnalyticsRange = '7d' | '30d' | '90d' | 'all';

export interface FunnelStageMetric {
  stage: LeadStatus;
  count: number;
  sharePct: number;
}

export interface PlatformAttributionMetric {
  platform: SocialPlatform;
  leadsCount: number;
  bookedCount: number;
  sharePct: number;
  bookingRatePct: number;
}

export interface TimeSeriesBucket {
  label: string;
  leadsCount: number;
  signupsCount: number;
}

export interface CategoryCoverageMetric {
  category: BlogCategory;
  postCount: number;
  totalReadMinutes: number;
}

export interface AnalyticsReport {
  range: AnalyticsRange;
  summary: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    qualifiedLeads: number;
    bookedLeads: number;
    contactedRatePct: number;
    bookedConversionPct: number;
    newMembersCount: number;
    totalMembersCount: number;
    openThreadsCount: number;
    resolvedThreadsCount: number;
    unreadThreadsCount: number;
    publishedPostsCount: number;
  };
  funnelStages: FunnelStageMetric[];
  platformPerformance: PlatformAttributionMetric[];
  dailySeries: TimeSeriesBucket[];
  categoryCoverage: CategoryCoverageMetric[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function getRangeStartMs(range: AnalyticsRange, nowMs: number = Date.now()): number {
  if (range === '7d') return nowMs - 7 * DAY_MS;
  if (range === '30d') return nowMs - 30 * DAY_MS;
  if (range === '90d') return nowMs - 90 * DAY_MS;
  return 0;
}

export function isWithinAnalyticsRange(
  timestampMs: number,
  range: AnalyticsRange,
  nowMs: number = Date.now()
): boolean {
  if (range === 'all') return true;
  const startMs = getRangeStartMs(range, nowMs);
  return timestampMs >= startMs && timestampMs <= nowMs + DAY_MS;
}

function roundPct(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

export function buildTimeSeriesBuckets(
  leads: readonly LeadRecord[],
  users: readonly UserAccount[],
  range: AnalyticsRange,
  nowMs: number = Date.now()
): TimeSeriesBucket[] {
  const bucketCount = range === '7d' ? 7 : range === '30d' ? 10 : 12;
  const spanDays = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const bucketWidthMs = (spanDays * DAY_MS) / bucketCount;
  const startMs = nowMs - spanDays * DAY_MS;

  const buckets: TimeSeriesBucket[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const bucketEndMs = startMs + (i + 1) * bucketWidthMs;
    const labelDate = new Date(bucketEndMs);
    const label = labelDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    buckets.push({ label, leadsCount: 0, signupsCount: 0 });
  }

  for (const lead of leads) {
    if (lead.createdAtMs < startMs) continue;
    const idx = Math.min(
      bucketCount - 1,
      Math.max(0, Math.floor((lead.createdAtMs - startMs) / bucketWidthMs))
    );
    buckets[idx].leadsCount += 1;
  }

  for (const user of users) {
    if (user.joinedAtMs < startMs) continue;
    const idx = Math.min(
      bucketCount - 1,
      Math.max(0, Math.floor((user.joinedAtMs - startMs) / bucketWidthMs))
    );
    buckets[idx].signupsCount += 1;
  }

  return buckets;
}

export function buildAnalyticsReport(params: {
  leads: readonly LeadRecord[];
  users: readonly UserAccount[];
  threads: readonly ChatThreadRecord[];
  posts: readonly BlogPostRecord[];
  range: AnalyticsRange;
  nowMs?: number;
}): AnalyticsReport {
  const nowMs = params.nowMs ?? Date.now();
  const scopedLeads = params.leads.filter((l) =>
    isWithinAnalyticsRange(l.createdAtMs, params.range, nowMs)
  );
  const scopedUsers = params.users.filter((u) =>
    isWithinAnalyticsRange(u.joinedAtMs, params.range, nowMs)
  );
  const scopedThreads = params.threads.filter((t) =>
    isWithinAnalyticsRange(t.updatedAtMs, params.range, nowMs)
  );

  const stageCounts: Record<LeadStatus, number> = {
    New: 0,
    Contacted: 0,
    Qualified: 0,
    Booked: 0,
  };
  const platformTotal: Record<SocialPlatform, number> = {
    Instagram: 0,
    Facebook: 0,
    TikTok: 0,
    X: 0,
    YouTube: 0,
    'Google Search': 0,
    Direct: 0,
  };
  const platformBooked: Record<SocialPlatform, number> = {
    Instagram: 0,
    Facebook: 0,
    TikTok: 0,
    X: 0,
    YouTube: 0,
    'Google Search': 0,
    Direct: 0,
  };

  for (const lead of scopedLeads) {
    stageCounts[lead.status] += 1;
    platformTotal[lead.socialPlatform] += 1;
    if (lead.status === 'Booked') {
      platformBooked[lead.socialPlatform] += 1;
    }
  }

  const totalLeads = scopedLeads.length;
  const progressedLeads =
    stageCounts.Contacted + stageCounts.Qualified + stageCounts.Booked;

  const funnelStages: FunnelStageMetric[] = LEAD_STATUSES.map((stage) => ({
    stage,
    count: stageCounts[stage],
    sharePct: roundPct(stageCounts[stage], totalLeads),
  }));

  const platformPerformance: PlatformAttributionMetric[] = SOCIAL_PLATFORMS.map(
    (platform) => {
      const count = platformTotal[platform];
      const booked = platformBooked[platform];
      return {
        platform,
        leadsCount: count,
        bookedCount: booked,
        sharePct: roundPct(count, totalLeads),
        bookingRatePct: roundPct(booked, count),
      };
    }
  ).sort((a, b) => b.leadsCount - a.leadsCount || b.bookedCount - a.bookedCount);

  const openThreadsCount = scopedThreads.filter((t) => t.status === 'Open').length;
  const resolvedThreadsCount = scopedThreads.filter((t) => t.status === 'Resolved').length;
  const unreadThreadsCount = scopedThreads.filter((t) => t.unreadByAdmin).length;

  const categories = BLOG_CATEGORIES.filter((c): c is BlogCategory => c !== 'All');
  const categoryCoverage: CategoryCoverageMetric[] = categories.map((category) => {
    const matching = params.posts.filter((p) => p.category === category && p.published);
    return {
      category,
      postCount: matching.length,
      totalReadMinutes: matching.reduce((sum, p) => sum + p.readTimeMinutes, 0),
    };
  });

  return {
    range: params.range,
    summary: {
      totalLeads,
      newLeads: stageCounts.New,
      contactedLeads: stageCounts.Contacted,
      qualifiedLeads: stageCounts.Qualified,
      bookedLeads: stageCounts.Booked,
      contactedRatePct: roundPct(progressedLeads, totalLeads),
      bookedConversionPct: roundPct(stageCounts.Booked, totalLeads),
      newMembersCount: scopedUsers.length,
      totalMembersCount: params.users.length,
      openThreadsCount,
      resolvedThreadsCount,
      unreadThreadsCount,
      publishedPostsCount: params.posts.filter((p) => p.published).length,
    },
    funnelStages,
    platformPerformance,
    dailySeries: buildTimeSeriesBuckets(scopedLeads, scopedUsers, params.range, nowMs),
    categoryCoverage,
  };
}

export function formatAnalyticsReportCsv(report: AnalyticsReport): string {
  const lines: string[] = [];
  lines.push(`"Emily Restaurant Analytics Report (${report.range.toUpperCase()})"`);
  lines.push('');
  lines.push('"Metric","Value"');
  lines.push(`"Total Leads","${report.summary.totalLeads}"`);
  lines.push(`"New Leads","${report.summary.newLeads}"`);
  lines.push(`"Contacted Leads","${report.summary.contactedLeads}"`);
  lines.push(`"Qualified Leads","${report.summary.qualifiedLeads}"`);
  lines.push(`"Booked Leads","${report.summary.bookedLeads}"`);
  lines.push(`"Outreach Engagement Rate (%)","${report.summary.contactedRatePct}"`);
  lines.push(`"Booked Conversion Rate (%)","${report.summary.bookedConversionPct}"`);
  lines.push(`"New Members Joined","${report.summary.newMembersCount}"`);
  lines.push(`"Open Live Chat Threads","${report.summary.openThreadsCount}"`);
  lines.push(`"Resolved Live Chat Threads","${report.summary.resolvedThreadsCount}"`);
  lines.push('');
  lines.push('"Social Platform","Leads","Share (%)","Booked","Booking Rate (%)"');
  for (const row of report.platformPerformance) {
    lines.push(
      `"${row.platform}","${row.leadsCount}","${row.sharePct}","${row.bookedCount}","${row.bookingRatePct}"`
    );
  }
  return lines.join('\n');
}
