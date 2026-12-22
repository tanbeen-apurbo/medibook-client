"use client";

import { ChevronLeft, ChevronRight, Loader2, RefreshCw, Star, StarHalf } from "lucide-react";
import { getInitials } from "@/lib/format";

// ============================================================
// Spinner + skeletons
// ============================================================

export function Spinner({ className = "h-5 w-5" }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function Skeleton({ className = "" }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function DoctorCardSkeleton() {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-2xl" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <div className="mt-5 space-y-2.5">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div className="mt-6 flex items-center justify-between">
        <Skeleton className="h-8 w-24 rounded-full" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="card overflow-hidden p-5">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-3 flex-1" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// StatusBadge — one place that decides the colors and labels
// ============================================================

const STATUS_CLASSES = {
  pending: "badge-pending",
  approved: "badge-approved",
  declined: "badge-declined",
  completed: "badge-completed",
  cancelled: "badge-cancelled",
  paid: "badge-paid",
  failed: "badge-failed",
  refunded: "badge-refunded",
  verified: "badge-verified",
  rejected: "badge-rejected",
  suspended: "badge-suspended",
  active: "badge-approved",
  blocked: "badge-declined",
};

const STATUS_LABELS = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
  completed: "Completed",
  cancelled: "Cancelled",
  paid: "Paid",
  unpaid: "Unpaid",
  failed: "Failed",
  refunded: "Refunded",
  verified: "Verified",
  rejected: "Rejected",
  suspended: "Suspended",
  active: "Active",
  blocked: "Blocked",
};

export function StatusBadge({ status, label, className = "" }) {
  const key = String(status || "").toLowerCase();
  const dot = {
    pending: "bg-amber-500",
    approved: "bg-emerald-500",
    completed: "bg-sky-500",
    declined: "bg-rose-500",
    cancelled: "bg-stone-400",
    paid: "bg-emerald-500",
    failed: "bg-rose-500",
    refunded: "bg-violet-500",
    verified: "bg-emerald-500",
    rejected: "bg-rose-500",
    suspended: "bg-stone-400",
    active: "bg-emerald-500",
    blocked: "bg-rose-500",
  }[key];

  return (
    <span className={`badge ${STATUS_CLASSES[key] || "badge-cancelled"} ${className}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
      {label || STATUS_LABELS[key] || status}
    </span>
  );
}

// ============================================================
// Avatar — profile image, or elegant gold initials
// ============================================================

const AVATAR_SIZES = {
  sm: "h-9 w-9 rounded-xl text-xs",
  md: "h-12 w-12 rounded-2xl text-sm",
  lg: "h-20 w-20 rounded-3xl text-xl",
  xl: "h-28 w-28 rounded-[2rem] text-3xl",
};

export function Avatar({ name = "", image = "", size = "md", className = "" }) {
  const sizeClass = AVATAR_SIZES[size] || AVATAR_SIZES.md;

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name || "Profile photo"}
        className={`${sizeClass} shrink-0 border border-border object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name || "Profile"}
      className={`${sizeClass} relative grid shrink-0 place-items-center overflow-hidden border border-brand/25 bg-gradient-to-br from-[#FFF1B8] via-[#FDCB23] to-[#ECA611] font-bold text-[#2a1e06] shadow-[inset_0_1px_0_rgba(255,255,255,.55)] dark:from-[#5b430d] dark:via-[#8f5f00] dark:to-[#c08a0d] dark:text-[#fff6cf] ${className}`}
    >
      <span className="relative z-10">{getInitials(name) || "MB"}</span>
      <span className="pointer-events-none absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white/30 blur-md" />
    </div>
  );
}

// ============================================================
// StarRating
// ============================================================

export function StarRating({ value = 0, size = 15, className = "" }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-amber-500 ${className}`}
      aria-label={`Rated ${rating} out of 5`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        if (rating >= index + 0.75) {
          return <Star key={index} size={size} className="fill-current" />;
        }
        if (rating >= index + 0.25) {
          return <StarHalf key={index} size={size} className="fill-current" />;
        }
        return (
          <Star
            key={index}
            size={size}
            className="text-border-strong"
            strokeWidth={1.8}
          />
        );
      })}
    </span>
  );
}

// ============================================================
// Form helpers
// ============================================================

export function Field({ label, htmlFor, error, hint, children, className = "" }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

// ============================================================
// EmptyState + ErrorState
// ============================================================

export function EmptyState({
  icon: Icon,
  title = "Nothing here yet",
  description = "",
  action = null,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-border-strong bg-surface-2/40 px-6 py-14 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl border border-brand/20 bg-brand/10 text-brand-strong">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-xl font-semibold text-text">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "We could not load this information. Please try again.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-rose-500/25 bg-rose-500/5 px-6 py-12 text-center"
    >
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300">
        <RefreshCw className="h-6 w-6" />
      </div>
      <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-sm mt-5">
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}

// ============================================================
// Pagination — server pages are 1-based
// ============================================================

function buildPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("start-ellipsis");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("end-ellipsis");
  pages.push(total);

  return pages;
}

export function Pagination({ page = 1, totalPages = 1, onChange }) {
  if (totalPages <= 1) return null;

  const pages = buildPageNumbers(page, totalPages);

  return (
    <nav
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
      aria-label="Pagination"
    >
      <button
        type="button"
        className="icon-btn disabled:pointer-events-none disabled:opacity-40"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((item) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={`h-10 min-w-10 cursor-pointer rounded-full px-3 text-sm font-semibold transition-all ${
              item === page
                ? "gradient-primary text-[#1f1707] shadow-glow"
                : "border border-border bg-surface text-text-soft hover:border-brand hover:text-brand-strong"
            }`}
          >
            {item}
          </button>
        ) : (
          <span key={item} className="px-1.5 text-sm text-muted">
            …
          </span>
        ),
      )}

      <button
        type="button"
        className="icon-btn disabled:pointer-events-none disabled:opacity-40"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
