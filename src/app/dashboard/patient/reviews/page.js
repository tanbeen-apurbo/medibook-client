"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  MessageSquareQuote,
  Pencil,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  Skeleton,
  StarRating,
  StatusBadge,
} from "@/components/ui/Primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { PageHeader } from "@/components/dashboard/Widgets";
import { ReviewModal } from "@/components/dashboard/ReviewModal";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { formatDateTime, formatShortDate, formatTime } from "@/lib/format";

export default function PatientReviewsPage() {
  const { toast } = useToast();

  const {
    data: reviewsData,
    loading: reviewsLoading,
    error: reviewsError,
    reload: reloadReviews,
  } = useApiData(() => apiFetch("/api/reviews/my"), []);

  const {
    data: completedData,
    loading: completedLoading,
    error: completedError,
    reload: reloadCompleted,
  } = useApiData(
    () => apiFetch("/api/appointments/my?status=completed&limit=50&sort=date_desc"),
    [],
  );

  const reviews = useMemo(() => reviewsData?.items || [], [reviewsData]);
  const completed = completedData?.items || [];

  const reviewedAppointmentIds = useMemo(
    () => new Set(reviews.map((review) => String(review.appointmentId))),
    [reviews],
  );

  const waiting = completed.filter(
    (appointment) => !reviewedAppointmentIds.has(String(appointment._id)),
  );

  const averageGiven = reviews.length
    ? (reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / reviews.length).toFixed(1)
    : "—";

  // compose = { appointment?, review? } — either a new review or editing one.
  const [compose, setCompose] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const refreshAll = () => {
    reloadReviews();
    reloadCompleted();
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);

    try {
      const result = await apiFetch(`/api/reviews/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast(result?.message || "Review deleted.", "success");
      setDeleteTarget(null);
      refreshAll();
    } catch (error) {
      toast(error?.message || "Could not delete the review.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Patient dashboard"
        title="My reviews"
        description="Share how your visits went and help other patients choose their doctor with confidence."
        actions={
          <button
            type="button"
            onClick={refreshAll}
            className="icon-btn"
            aria-label="Refresh reviews"
            title="Refresh"
          >
            <RefreshCw
              className={`h-4 w-4 ${(reviewsLoading || completedLoading) && reviewsData ? "animate-spin" : ""}`}
            />
          </button>
        }
      />

      {/* ---------- Summary strip ---------- */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand-strong">
            <MessageSquareQuote className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              Reviews written
            </p>
            <p className="font-display text-2xl font-semibold leading-tight text-text">
              {reviewsLoading && !reviewsData ? "…" : reviews.length}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Star className="h-5 w-5 fill-current" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              Average rating given
            </p>
            <p className="font-display text-2xl font-semibold leading-tight text-text">
              {averageGiven}
              {reviews.length > 0 && (
                <span className="font-sans text-sm font-medium text-muted"> / 5</span>
              )}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sky-500/15 text-sky-700 dark:text-sky-300">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              Visits waiting for feedback
            </p>
            <p className="font-display text-2xl font-semibold leading-tight text-text">
              {completedLoading && !completedData ? "…" : waiting.length}
            </p>
          </div>
        </div>
      </div>

      {/* ---------- Visits waiting for a review ---------- */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
              <Sparkles className="h-5 w-5 text-brand" />
              Visits waiting for your review
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              You can review any completed visit once.
            </p>
          </div>
        </div>

        <div className="mt-5">
          {completedLoading && !completedData ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-border p-5">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-2.5 h-3 w-2/3" />
                  <Skeleton className="mt-4 h-9 w-32 rounded-full" />
                </div>
              ))}
            </div>
          ) : completedError && !completedData ? (
            <ErrorState
              title="Could not load your completed visits"
              message={completedError}
              onRetry={() => reloadCompleted()}
            />
          ) : completed.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border-strong bg-surface-2/40 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <p className="text-sm leading-relaxed text-muted">
                  You have no completed visits yet. Once a visit is marked as completed by your
                  doctor, you can share your experience here.
                </p>
              </div>
              <Link href="/doctors" className="btn btn-outline btn-sm shrink-0">
                Find a doctor
              </Link>
            </div>
          ) : waiting.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5 text-sm text-text-soft">
              <Sparkles className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <p>
                <span className="font-bold text-text">You are all caught up.</span> You have
                reviewed every completed visit. Thank you for helping other patients.
              </p>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {waiting.map((appointment) => (
                <li
                  key={String(appointment._id)}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-2/30 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-text">
                        Dr. {appointment.doctorName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{appointment.specialization}</p>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-brand" />
                      {formatShortDate(appointment.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-brand" />
                      {formatTime(appointment.time)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCompose({ appointment, review: null })}
                    className="btn btn-primary btn-sm self-start"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Write a review
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ---------- Written reviews ---------- */}
      <section className="mt-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-text">
            Reviews you&apos;ve written
          </h2>
          {reviews.length > 0 && (
            <span className="badge badge-gold">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </span>
          )}
        </div>

        {reviewsLoading && !reviewsData ? (
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card space-y-3 p-6">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-2xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-8 w-32 rounded-full" />
              </div>
            ))}
          </div>
        ) : reviewsError && !reviewsData ? (
          <ErrorState
            title="We could not load your reviews"
            message={reviewsError}
            onRetry={() => reloadReviews()}
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="No reviews yet"
            description="After a completed visit, share a few words about your experience. Your feedback helps the whole community."
          />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {reviews.map((review) => (
              <li
                key={String(review._id)}
                className="card flex flex-col p-5 transition-all duration-300 hover:border-border-strong hover:shadow-lift sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xl font-semibold leading-tight text-text">
                      Dr. {review.doctorName}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Written {formatDateTime(review.createdAt)}
                      {review.updatedAt &&
                        new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 60000 &&
                        " · edited"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StarRating value={review.rating} size={15} />
                    <p className="mt-1 text-xs font-bold text-text">{review.rating}/5</p>
                  </div>
                </div>

                <blockquote className="mt-4 flex-1 rounded-2xl border border-border bg-surface-2/40 p-4 text-sm leading-relaxed text-text-soft">
                  “{review.comment}”
                </blockquote>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompose({ appointment: null, review })}
                    className="btn btn-outline btn-sm"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    className="btn btn-ghost btn-sm !text-rose-600 hover:!bg-rose-500/10 dark:!text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Write / edit modal ---------- */}
      <ReviewModal
        open={Boolean(compose)}
        appointment={compose?.appointment || undefined}
        review={compose?.review || null}
        onClose={() => setCompose(null)}
        onSaved={refreshAll}
      />

      {/* ---------- Delete confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this review?"
        message="Your review will be removed from the doctor's profile and their rating will be recalculated. This cannot be undone."
        confirmLabel="Delete review"
        cancelLabel="Keep review"
        danger
      />
    </div>
  );
}
