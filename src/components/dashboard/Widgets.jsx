"use client";

import { Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/Primitives";

// ============================================================
// PageHeader — every dashboard page starts with this
// ============================================================
export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

// ============================================================
// StatCard — a single number with an icon and optional hint
// ============================================================

const STAT_TONES = {
  gold: "bg-brand/15 text-brand-strong",
  emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  sky: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  rose: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  violet: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "gold" }) {
  return (
    <div className="card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
          {label}
        </p>
        {Icon && (
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${STAT_TONES[tone] || STAT_TONES.gold}`}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold leading-none tracking-tight text-text">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

// ============================================================
// Panel — a titled card used for charts, tables and lists
// ============================================================
export function Panel({
  title,
  description,
  action,
  children,
  className = "",
  bodyClassName = "mt-5",
}) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-xl font-semibold leading-tight text-text">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className={title || action ? bodyClassName : ""}>{children}</div>
    </section>
  );
}

// ============================================================
// BarChart — a dependency-free vertical bar chart
// data: [{ label: "May", value: 120 }, ...]
// ============================================================
export function BarChart({
  data = [],
  height = 200,
  formatValue = (value) => value,
  emptyText = "No data for this period yet.",
}) {
  const max = Math.max(1, ...data.map((item) => Number(item.value) || 0));
  const hasValues = data.some((item) => Number(item.value) > 0);

  if (!hasValues) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-2/40 px-4 text-center"
        style={{ height }}
      >
        <Inbox className="h-6 w-6 text-muted" />
        <p className="mt-2 text-sm text-muted">{emptyText}</p>
      </div>
    );
  }

  return (
    <div>
      <div
        className="flex items-end gap-2 sm:gap-4"
        style={{ height }}
        role="img"
        aria-label="Bar chart"
      >
        {data.map((item) => {
          const value = Number(item.value) || 0;
          const percent = Math.max(value > 0 ? 4 : 0, Math.round((value / max) * 100));

          return (
            <div key={item.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[11px] font-bold text-text-soft opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {formatValue(value)}
              </span>
              <div
                title={`${item.label}: ${formatValue(value)}`}
                className="relative flex w-full max-w-14 flex-1 items-end"
              >
                <div
                  className="w-full rounded-t-xl gradient-primary shadow-[0_-6px_18px_-8px_rgba(236,166,17,.6)] transition-all duration-500 group-hover:brightness-110"
                  style={{ height: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-2 border-t border-border pt-2 sm:gap-4">
        {data.map((item) => (
          <span
            key={item.label}
            className="flex-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// DonutChart — pure CSS conic-gradient ring + legend
// data: [{ label, value, color }] where color is any CSS color
// ============================================================
export function DonutChart({
  data = [],
  centerLabel = "Total",
  centerValue,
  size = 184,
}) {
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  // Build the list of colour stops without mutating any outer variable.
  const { stops } = data
    .filter((item) => Number(item.value) > 0)
    .reduce(
      (state, item) => {
        const end = state.cursor + (Number(item.value) / total) * 100;
        return {
          cursor: end,
          stops: [...state.stops, `${item.color} ${state.cursor}% ${end}%`],
        };
      },
      { cursor: 0, stops: [] },
    );

  const background = stops.length
    ? `conic-gradient(${stops.join(", ")})`
    : "conic-gradient(var(--border) 0% 100%)";

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
      <div
        className="relative grid shrink-0 place-items-center rounded-full"
        style={{
          width: size,
          height: size,
          background,
          WebkitMask:
            "radial-gradient(farthest-side, transparent calc(100% - 30px), #000 calc(100% - 29px))",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 30px), #000 calc(100% - 29px))",
        }}
        role="img"
        aria-label={`${centerLabel}: ${centerValue ?? total}`}
      >
        <div
          className="grid place-items-center rounded-full bg-surface"
          style={{ width: size - 60, height: size - 60 }}
        >
          <div className="text-center leading-tight">
            <p className="font-display text-2xl font-semibold text-text">
              {centerValue ?? total}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
              {centerLabel}
            </p>
          </div>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2.5">
        {data.map((item) => {
          const value = Number(item.value) || 0;
          const percent = total ? Math.round((value / total) * 100) : 0;

          return (
            <li key={item.label} className="flex items-center gap-3 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: item.color }}
              />
              <span className="flex-1 capitalize text-text-soft">{item.label}</span>
              <span className="font-bold text-text">{value}</span>
              <span className="w-10 text-right text-xs text-muted">{percent}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ============================================================
// FilterChip — pill button used for status/role filters
// ============================================================
export function FilterChip({ active, children, onClick, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
        active
          ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
          : "border-border bg-surface text-text-soft hover:border-brand hover:text-brand-strong"
      }`}
    >
      {children}
      {typeof count === "number" && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
            active ? "bg-[#1f1707]/10" : "bg-surface-2 text-muted"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ============================================================
// Small loading block for card bodies
// ============================================================
export function CardSkeleton({ lines = 4, className = "" }) {
  return (
    <div className={`card space-y-3 p-6 ${className}`}>
      <Skeleton className="h-5 w-1/3" />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className="h-3 w-full" />
      ))}
    </div>
  );
}
