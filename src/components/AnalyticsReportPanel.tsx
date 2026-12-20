import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import type {
  BlogPostRecord,
  ChatThreadRecord,
  LeadRecord,
  UserAccount,
} from '../types';
import {
  type AnalyticsRange,
  buildAnalyticsReport,
  formatAnalyticsReportCsv,
} from '../utils/analyticsLogic';

interface AnalyticsReportPanelProps {
  leads: LeadRecord[];
  users: UserAccount[];
  threads: ChatThreadRecord[];
  posts: BlogPostRecord[];
}

const RANGE_OPTIONS: { id: AnalyticsRange; label: string }[] = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
  { id: 'all', label: 'All Time' },
];

export const AnalyticsReportPanel: React.FC<AnalyticsReportPanelProps> = ({
  leads,
  users,
  threads,
  posts,
}) => {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [hoveredBucketIdx, setHoveredBucketIdx] = useState<number | null>(null);

  const report = useMemo(
    () => buildAnalyticsReport({ leads, users, threads, posts, range }),
    [leads, users, threads, posts, range]
  );

  const maxBucketVal = useMemo(() => {
    let max = 1;
    for (const b of report.dailySeries) {
      if (b.leadsCount > max) max = b.leadsCount;
      if (b.signupsCount > max) max = b.signupsCount;
    }
    return max;
  }, [report.dailySeries]);

  const handleDownloadReport = () => {
    const csv = formatAnalyticsReportCsv(report);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `emily-restaurant-analytics-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeBucket =
    hoveredBucketIdx !== null ? report.dailySeries[hoveredBucketIdx] || null : null;

  return (
    <div className="space-y-6">
      {/* Reporting Controls Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E3DD] rounded-xl p-4">
        <div
          role="group"
          aria-label="Reporting timeframe"
          className="flex flex-wrap items-center gap-1 bg-[#F3F2EF] p-1 rounded-lg w-fit"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#161816] shadow-xs'
                    : 'text-[#575B56] hover:text-[#161816]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export Analytics CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#161816] border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print Report
          </button>
        </div>
      </div>

      {/* Executive Analytics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white border border-[#E5E3DD] rounded-xl p-4 space-y-1">
          <p className="text-xs text-[#575B56]">Scoped Leads</p>
          <p className="text-2xl font-semibold text-[#161816] font-mono tabular-nums">
            {report.summary.totalLeads}
          </p>
          <p className="text-[11px] text-[#575B56]">Captured in window</p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-4 space-y-1">
          <p className="text-xs text-[#575B56]">Outreach Rate</p>
          <p className="text-2xl font-semibold text-[#0369A1] font-mono tabular-nums">
            {report.summary.contactedRatePct}%
          </p>
          <p className="text-[11px] text-[#575B56]">Contacted or beyond</p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-4 space-y-1">
          <p className="text-xs text-[#575B56]">Booked Rate</p>
          <p className="text-2xl font-semibold text-[#15803D] font-mono tabular-nums">
            {report.summary.bookedConversionPct}%
          </p>
          <p className="text-[11px] text-[#575B56]">
            {report.summary.bookedLeads} confirmed bookings
          </p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-4 space-y-1">
          <p className="text-xs text-[#575B56]">New Members</p>
          <p className="text-2xl font-semibold text-[#9A7B3E] font-mono tabular-nums">
            {report.summary.newMembersCount}
          </p>
          <p className="text-[11px] text-[#575B56]">
            {report.summary.totalMembersCount} total accounts
          </p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-4 space-y-1">
          <p className="text-xs text-[#575B56]">Open Chats</p>
          <p className="text-2xl font-semibold text-[#B45309] font-mono tabular-nums">
            {report.summary.openThreadsCount}
          </p>
          <p className="text-[11px] text-[#575B56]">
            {report.summary.unreadThreadsCount} awaiting reply
          </p>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-4 space-y-1">
          <p className="text-xs text-[#575B56]">Published Posts</p>
          <p className="text-2xl font-semibold text-[#1B4D3E] font-mono tabular-nums">
            {report.summary.publishedPostsCount}
          </p>
          <p className="text-[11px] text-[#575B56]">Active journal stories</p>
        </div>
      </div>

      {/* Time-Series SVG Acquisition Chart */}
      <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#161816]">
              Lead Capture &amp; Member Signups Over Time
            </h2>
            <p className="text-xs text-[#575B56]">
              {activeBucket
                ? `${activeBucket.label}: ${activeBucket.leadsCount} leads, ${activeBucket.signupsCount} new members`
                : 'Hover or focus a period column to inspect exact lead and signup counts.'}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#575B56]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#1B4D3E]" aria-hidden="true" />
              Leads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#9A7B3E]" aria-hidden="true" />
              Joined Accounts
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            role="img"
            aria-label="Lead capture and member signups trend chart"
            viewBox="0 0 720 220"
            className="w-full min-w-[540px] h-56"
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = 176 - ratio * 144;
              const tickVal = Math.round(maxBucketVal * ratio);
              return (
                <g key={idx}>
                  <line
                    x1={44}
                    y1={y}
                    x2={704}
                    y2={y}
                    stroke="#E5E3DD"
                    strokeDasharray={ratio === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={36}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#575B56] text-[10px] font-mono"
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {report.dailySeries.map((bucket, idx) => {
              const slotWidth = 656 / report.dailySeries.length;
              const groupX = 48 + idx * slotWidth;
              const barW = Math.min(18, slotWidth * 0.34);
              const leadH = (bucket.leadsCount / maxBucketVal) * 144;
              const signupH = (bucket.signupsCount / maxBucketVal) * 144;
              const isHovered = hoveredBucketIdx === idx;

              return (
                <g
                  key={bucket.label + idx}
                  tabIndex={0}
                  onMouseEnter={() => setHoveredBucketIdx(idx)}
                  onMouseLeave={() => setHoveredBucketIdx(null)}
                  onFocus={() => setHoveredBucketIdx(idx)}
                  onBlur={() => setHoveredBucketIdx(null)}
                  className="cursor-pointer outline-none"
                >
                  <rect
                    x={groupX}
                    y={24}
                    width={slotWidth}
                    height={160}
                    fill={isHovered ? '#F3F2EF' : 'transparent'}
                    rx={4}
                  />
                  <rect
                    x={groupX + slotWidth / 2 - barW - 2}
                    y={176 - leadH}
                    width={barW}
                    height={Math.max(2, leadH)}
                    fill="#1B4D3E"
                    rx={2}
                  />
                  <rect
                    x={groupX + slotWidth / 2 + 2}
                    y={176 - signupH}
                    width={barW}
                    height={Math.max(2, signupH)}
                    fill="#9A7B3E"
                    rx={2}
                  />
                  <text
                    x={groupX + slotWidth / 2}
                    y={198}
                    textAnchor="middle"
                    className="fill-[#575B56] text-[10px]"
                  >
                    {bucket.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Funnel & Social Attribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Funnel */}
        <div className="lg:col-span-5 bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#161816]">Lead Pipeline Funnel</h2>
            <p className="text-xs text-[#575B56]">
              Distribution across reservation and event follow-up stages
            </p>
          </div>

          <div className="space-y-4">
            {report.funnelStages.map((item) => {
              const barColor =
                item.stage === 'Booked'
                  ? 'bg-[#15803D]'
                  : item.stage === 'Qualified'
                  ? 'bg-[#1B4D3E]'
                  : item.stage === 'Contacted'
                  ? 'bg-[#0369A1]'
                  : 'bg-[#B45309]';

              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#161816]">{item.stage}</span>
                    <span className="font-mono tabular-nums text-[#575B56]">
                      {item.count} ({item.sharePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#F3F2EF] rounded-xs overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-xs`}
                      style={{ width: `${Math.max(item.count > 0 ? 4 : 0, item.sharePct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social Platform Attribution Report */}
        <div className="lg:col-span-7 bg-white border border-[#E5E3DD] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E3DD]">
            <h2 className="text-base font-semibold text-[#161816]">
              Social Platform Attribution Report
            </h2>
            <p className="text-xs text-[#575B56]">
              Lead volume and booking conversion performance by discovery channel
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E3DD] bg-[#F3F2EF]/60 text-xs text-[#575B56]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Platform</th>
                  <th className="py-2.5 px-4 font-medium text-right">Leads</th>
                  <th className="py-2.5 px-4 font-medium text-right">Share</th>
                  <th className="py-2.5 px-4 font-medium text-right">Booked</th>
                  <th className="py-2.5 px-4 font-medium text-right">Booking Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DD]">
                {report.platformPerformance.map((row) => (
                  <tr key={row.platform} className="hover:bg-[#FAF9F7]">
                    <td className="py-2.5 px-4 font-medium text-[#161816]">{row.platform}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#161816]">
                      {row.leadsCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#575B56]">
                      {row.sharePct}%
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#15803D]">
                      {row.bookedCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#161816]">
                      {row.bookingRatePct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Live Concierge & Editorial Content Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#161816]">
            Live Concierge Chat Operations
          </h2>
          <div className="grid grid-cols-3 gap-4 border-t border-[#E5E3DD] pt-4">
            <div>
              <p className="text-xs text-[#575B56]">Open Threads</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#B45309]">
                {report.summary.openThreadsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#575B56]">Resolved</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#15803D]">
                {report.summary.resolvedThreadsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#575B56]">Unread Guest</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#161816]">
                {report.summary.unreadThreadsCount}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#161816]">
            Journal Coverage by Category
          </h2>
          <div className="divide-y divide-[#E5E3DD] border-t border-[#E5E3DD]">
            {report.categoryCoverage.map((cat) => (
              <div
                key={cat.category}
                className="py-2.5 flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#161816]">{cat.category}</span>
                <span className="font-mono tabular-nums text-[#575B56]">
                  {cat.postCount} articles · {cat.totalReadMinutes} min total read
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
