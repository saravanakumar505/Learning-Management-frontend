import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Link2, MoreHorizontal, Sparkles } from 'lucide-react';

/**
 * Zentra-style Overview Page Header (Image 3)
 */
export function ZentraOverviewHeader({ title = 'Overview', subtitle, actions }) {
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-[2.35rem]">
            {title}
          </h1>
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 shadow-xs"
            aria-hidden="true"
          >
            <Link2 className="h-3.5 w-3.5" />
          </span>
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-xs">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          Live · {todayLabel}
        </span>
        {actions}
      </div>
    </div>
  );
}

/**
 * Zentra-style Striped Blue Vertical Metric Columns Card (Image 3 Left Panel)
 */
export function ZentraColumnsCard({
  title,
  columns = [],
  actionTo,
  actionTitle = 'View details',
  quickLinks = [],
}) {
  const defaultIdx = Math.min(
    columns.length > 2 ? Math.floor(columns.length / 2) : 0,
    Math.max(0, columns.length - 1)
  );
  const [activeIdx, setActiveIdx] = useState(defaultIdx);

  const numericValues = columns.map((c) => Math.max(0, Number(c.rawValue) || 0));
  const maxVal = Math.max(...numericValues, 1);

  return (
    <div className="zentra-card relative flex flex-col justify-between overflow-hidden p-5 sm:p-6">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
        {actionTo ? (
          <Link
            to={actionTo}
            title={actionTitle}
            aria-label={actionTitle}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Link>
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-400">
            <MoreHorizontal className="h-4 w-4" />
          </span>
        )}
      </div>

      {/* Multi-Column Metric Strips + Hatched Blue Vertical Bars */}
      <div className="mt-5 overflow-x-auto pb-1">
        <div
          className="grid min-w-[480px] divide-x divide-slate-100"
          style={{
            gridTemplateColumns: `repeat(${Math.max(columns.length, 1)}, minmax(0, 1fr))`,
          }}
        >
          {columns.map((col, idx) => {
            const isActive = idx === activeIdx;
            const raw = Math.max(0, Number(col.rawValue) || 0);
            const heightPct = Math.max(18, Math.round((raw / maxVal) * 100));

            return (
              <button
                key={col.label}
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onFocus={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className={`group relative flex flex-col justify-between px-3 pt-2 text-left transition focus:outline-none ${
                  isActive
                    ? 'bg-gradient-to-b from-blue-50/70 via-blue-50/35 to-transparent'
                    : 'hover:bg-slate-50/60'
                }`}
              >
                {/* Metric Label & Big Value */}
                <div>
                  <p
                    className={`truncate text-[11px] font-medium transition ${
                      isActive ? 'text-slate-900 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {col.label}
                  </p>
                  <p
                    className={`mt-1 text-2xl font-semibold tracking-tight tabular-nums transition sm:text-[1.7rem] ${
                      isActive ? 'text-slate-900' : 'text-slate-400/90'
                    }`}
                  >
                    {col.value}
                  </p>
                </div>

                {/* Bar Stage */}
                <div className="relative mt-6 flex h-44 w-full flex-col items-center justify-end">
                  {/* Floating Pill Tooltip on Active Column */}
                  {isActive && col.tooltipText && (
                    <div className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-md">
                      {col.tooltipText}
                    </div>
                  )}

                  {/* Small Blue Capsule Cap Above Bar */}
                  <div
                    className={`mb-1.5 h-1 w-6 rounded-full transition ${
                      isActive ? 'bg-blue-600' : 'bg-blue-400/70'
                    }`}
                  />

                  {/* Hatched or Active Royal-Blue Column */}
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      isActive ? 'zentra-bar-active shadow-sm' : 'zentra-bar-hatched opacity-85'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom Explore Strip (Matches Image 3 Bottom Assistant Prompt Look) */}
      {quickLinks.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-100/80 bg-gradient-to-r from-blue-50/70 via-slate-50/80 to-indigo-50/60 px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Quick jump:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {quickLinks.map((ql) => (
              <Link
                key={ql.to}
                to={ql.to}
                className="rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-xs transition hover:border-slate-900 hover:bg-[#181B20] hover:text-white"
              >
                {ql.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Zentra-style Hero Value + Hatched Horizontal Pill Progress Card (Image 3 Right Panel)
 */
export function ZentraVolumeCard({
  title,
  heroValue,
  heroSubtitle,
  bars = [],
}) {
  const toneClass = {
    green: 'zentra-pill-green',
    blue: 'zentra-pill-blue',
    amber: 'zentra-pill-amber',
    indigo: 'zentra-pill-indigo',
  };

  return (
    <div className="zentra-card flex flex-col justify-between p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-[2.6rem] leading-none">
          {heroValue}
        </p>
        {heroSubtitle && (
          <p className="mt-2 text-xs font-medium text-slate-400">{heroSubtitle}</p>
        )}
      </div>

      <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">
        {bars.map((bar) => {
          const pct = Math.max(8, Math.min(100, Number(bar.percent) || 0));
          return (
            <div key={bar.label}>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-600">{bar.label}</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {bar.valueText}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    toneClass[bar.tone] || toneClass.blue
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

