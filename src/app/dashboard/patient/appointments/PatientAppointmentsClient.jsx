"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CalendarX,
  Clock,
  CreditCard,
  MapPin,
  MessageSquareQuote,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Spinner,
  StatusBadge,
} from "@/components/ui/Primitives";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/dashboard/Widgets";
import { ReviewModal } from "@/components/dashboard/ReviewModal";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch, buildQuery } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import {
  formatCurrency,
  formatRelativeDay,
  formatShortDate,
  formatTime,
} from "@/lib/format";
import { STATUS_LABELS } from "@/lib/validation";

const STATUS_TABS = ["all", "pending", "approved", "completed", "cancelled", "declined"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "date_asc", label: "Visit date: soonest" },
  { value: "date_desc", label: "Visit date: latest" },
  { value: "oldest", label: "Oldest first" },
];

const PAGE_SIZE = 8;

export default function PatientAppointmentsPage() {
  const { toast } = useToast();

  // ---------- Filters ----------
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // Debounce the search box.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useMemo(
    () => buildQuery({ status, search, sort, page, limit: PAGE_SIZE }),
    [status, search, sort, page],
  );

  const { data, loading, error, reload } = useApiData(
    () => apiFetch(`/api/appointments/my${query}`),
    [query],
  );

  const { data: reviewsData, reload: reloadReviews } = useApiData(
    () => apiFetch("/api/reviews/my"),
    [],
  );

  const reviewsByAppointment = useMemo(() => {
    const map = new Map();
    (reviewsData?.items || []).forEach((review) => {
      map.set(String(review.appointmentId), review);
    });
    return map;
  }, [reviewsData]);

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  // ---------- Action state ----------
  const [payingId, setPayingId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { type, appointment }
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [editing, setEditing] = useState(null); // appointment being edited
  const [editReason, setEditReason] = useState("");
  const [editError, setEditError] = useState("");
  const [editBusy, setEditBusy] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);

  const activeFilters = status !== "all" || search !== "" || sort !== "newest";

  const clearFilters = () => {
    setStatus("all");
    setSearchInput("");
    setSearch("");
    setSort("newest");
    setPage(1);
  };

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  // ---------- Pay now ----------
  const handlePay = async (appointment) => {
    if (payingId) return;
    setPayingId(appointment._id);

    try {
      const checkout = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ appointmentId: appointment._id }),
      });

      if (!checkout?.checkoutUrl) {
        throw new Error("Stripe did not return a checkout link. Please try again.");
      }

      window.location.assign(checkout.checkoutUrl);
    } catch (err) {
      toast(err?.message || "We could not start the payment. Please try again.", "error");
      setPayingId(null);
    }
  };

  // ---------- Cancel / delete (confirm dialog) ----------
  const runConfirm = async () => {
    if (!confirm || confirmBusy) return;
    setConfirmBusy(true);

    const { type, appointment } = confirm;

    try {
      const result =
        type === "cancel"
          ? await apiFetch(`/api/appointments/${appointment._id}/cancel`, { method: "PATCH" })
          : await apiFetch(`/api/appointments/${appointment._id}`, { method: "DELETE" });

      toast(result?.message || "Done.", "success");
      setConfirm(null);
      reload();
    } catch (err) {
      toast(err?.message || "That action could not be completed.", "error");
    } finally {
      setConfirmBusy(false);
    }
  };

  // ---------- Edit reason (modal) ----------
  const openEdit = (appointment) => {
    setEditing(appointment);
    setEditReason(appointment.reason || "");
    setEditError("");
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    if (!editing || editBusy) return;

    if (editReason.trim().length < 5) {
      setEditError("Please describe the reason in at least 5 characters.");
      return;
    }

    setEditBusy(true);
    setEditError("");

    try {
      const result = await apiFetch(`/api/appointments/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({ reason: editReason.trim() }),
      });
      toast(result?.message || "Appointment updated.", "success");
      setEditing(null);
      reload();
    } catch (err) {
      setEditError(err?.message || "Could not update the appointment.");
    } finally {
      setEditBusy(false);
    }
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Patient dashboard"
        title="My appointments"
        description="Track every request, pay for pending visits, and manage your history — all in one place."
        actions={
          <>
            <button
              type="button"
              onClick={() => reload()}
              className="icon-btn"
              aria-label="Refresh appointments"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading && data ? "animate-spin" : ""}`} />
            </button>
            <Link href="/doctors" className="btn btn-primary">
              <CalendarDays className="h-4 w-4" />
              Book new visit
            </Link>
          </>
        }
      />

      {/* ---------- Toolbar ---------- */}
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search doctor, specialty or clinic"
              aria-label="Search your appointments"
              className="input pl-11"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
              Sort
            </span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              aria-label="Sort appointments"
              className="select !w-auto min-w-[190px] !rounded-full !py-2.5 !text-xs !font-semibold"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => changeStatus(tab)}
              aria-pressed={status === tab}
              className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold capitalize transition-all duration-200 ${
                status === tab
                  ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                  : "border-border bg-surface text-text-soft hover:border-brand hover:text-brand-strong"
              }`}
            >
              {tab === "all" ? "All" : STATUS_LABELS[tab] || tab}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mt-5">
        {loading && !data ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card p-5 sm:p-6">
                <div className="flex gap-4">
                  <Skeleton className="h-16 w-16 rounded-2xl" />
                  <div className="flex-1 space-y-2.5">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-12 w-full rounded-2xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error && !data ? (
          <ErrorState
            title="We could not load your appointments"
            message={error}
            onRetry={() => reload()}
          />
        ) : (
          <>
            {error && data && (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </span>
                <button type="button" onClick={() => reload()} className="btn btn-outline btn-sm">
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && (
              <p className="mb-4 text-sm text-muted">
                Showing{" "}
                <span className="font-bold text-text">
                  {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, total)}
                </span>{" "}
                of <span className="font-bold text-text">{total}</span>{" "}
                {total === 1 ? "appointment" : "appointments"}
              </p>
            )}

            {items.length === 0 && !loading ? (
              <EmptyState
                icon={CalendarX}
                title="No appointments found"
                description={
                  activeFilters
                    ? "Nothing matches these filters. Try another status or clear your search."
                    : "You have not booked a visit yet. Find a verified specialist and choose a time that suits you."
                }
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    {activeFilters && (
                      <button type="button" onClick={clearFilters} className="btn btn-outline">
                        Clear filters
                      </button>
                    )}
                    <Link href="/doctors" className="btn btn-primary">
                      Find a doctor
                    </Link>
                  </div>
                }
              />
            ) : (
              <div className="space-y-4">
                {items.map((appointment) => {
                  const review = reviewsByAppointment.get(String(appointment._id));
                  const canPay =
                    !["cancelled", "declined"].includes(appointment.status) &&
                    !["paid", "refunded"].includes(appointment.paymentStatus);
                  const canCancel = ["pending", "approved"].includes(appointment.status);
                  const canDelete = ["cancelled", "declined"].includes(appointment.status);
                  const isCompleted = appointment.status === "completed";

                  return (
                    <article
                      key={String(appointment._id)}
                      className="card p-5 transition-all duration-300 hover:border-border-strong hover:shadow-lift sm:p-6"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                        {/* Date tile */}
                        <div className="flex w-full shrink-0 items-center gap-4 lg:w-auto lg:flex-col lg:gap-1.5">
                          <div className="grid w-16 place-items-center rounded-2xl border border-brand/25 bg-brand/10 py-2.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-strong">
                              {formatShortDate(appointment.date).split(" ")[0]}
                            </span>
                            <span className="font-display text-2xl font-semibold leading-none text-text">
                              {formatShortDate(appointment.date).split(" ")[1]}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-muted lg:text-center">
                            {formatRelativeDay(appointment.date)}
                          </span>
                        </div>

                        {/* Main info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-display text-xl font-semibold leading-tight text-text">
                                Dr. {appointment.doctorName}
                              </h3>
                              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-brand-strong">
                                {appointment.specialization}
                                <span className="hidden h-3.5 w-px bg-border-strong sm:block" />
                                <span className="inline-flex items-center gap-1 font-medium text-muted">
                                  <MapPin className="h-3.5 w-3.5 text-brand" />
                                  {appointment.hospital}
                                </span>
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge status={appointment.status} />
                              {appointment.paymentStatus && (
                                <StatusBadge
                                  status={appointment.paymentStatus}
                                  label={
                                    appointment.paymentStatus === "pending"
                                      ? "Payment pending"
                                      : undefined
                                  }
                                />
                              )}
                            </div>
                          </div>

                          <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-soft">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays className="h-4 w-4 text-brand" />
                              {formatRelativeDay(appointment.date)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-4 w-4 text-brand" />
                              {formatTime(appointment.time)}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-bold text-text">
                              <CreditCard className="h-4 w-4 text-brand" />
                              {formatCurrency(appointment.fee)}
                            </span>
                          </div>

                          {appointment.reason && (
                            <div className="mt-4 rounded-2xl border border-border bg-surface-2/50 p-3.5">
                              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                                Your note to the doctor
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-text-soft">
                                {appointment.reason}
                              </p>
                            </div>
                          )}

                          {isCompleted && (
                            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                              <MessageSquareQuote className="h-3.5 w-3.5 text-brand" />
                              {review
                                ? "You reviewed this visit. You can edit your review any time."
                                : "How did the visit go? Leave a review to help other patients."}
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2 lg:w-44 lg:shrink-0 lg:flex-col lg:items-stretch">
                          {canPay && (
                            <button
                              type="button"
                              onClick={() => handlePay(appointment)}
                              disabled={payingId === appointment._id}
                              className="btn btn-primary btn-sm"
                            >
                              {payingId === appointment._id ? (
                                <>
                                  <Spinner className="h-3.5 w-3.5" />
                                  Opening Stripe…
                                </>
                              ) : (
                                <>
                                  <CreditCard className="h-3.5 w-3.5" />
                                  Pay {formatCurrency(appointment.fee)}
                                </>
                              )}
                            </button>
                          )}

                          {isCompleted && (
                            <button
                              type="button"
                              onClick={() => setReviewTarget(appointment)}
                              className="btn btn-soft btn-sm"
                            >
                              <MessageSquareQuote className="h-3.5 w-3.5" />
                              {review ? "Edit review" : "Leave a review"}
                            </button>
                          )}

                          {appointment.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => openEdit(appointment)}
                              className="btn btn-outline btn-sm"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit note
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setConfirm({ type: "cancel", appointment })}
                              className="btn btn-outline btn-sm !text-rose-600 hover:!border-rose-500/50 hover:!bg-rose-500/10 hover:!text-rose-700 dark:!text-rose-400 dark:hover:!text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel visit
                            </button>
                          )}

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setConfirm({ type: "delete", appointment })}
                              className="btn btn-ghost btn-sm !text-rose-600 hover:!bg-rose-500/10 dark:!text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete record
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
            )}
          </>
        )}
      </div>

      {/* ---------- Edit note modal ---------- */}
      <Modal
        open={Boolean(editing)}
        onClose={editBusy ? () => {} : () => setEditing(null)}
        title="Edit your note"
        description="You can update the reason for your visit while the appointment is still pending doctor approval."
        footer={
          <>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setEditing(null)}
              disabled={editBusy}
            >
              Keep it as it is
            </button>
            <button type="submit" form="edit-reason-form" className="btn btn-primary" disabled={editBusy}>
              {editBusy && <Spinner className="h-4 w-4" />}
              Save note
            </button>
          </>
        }
      >
        <form id="edit-reason-form" onSubmit={saveEdit} className="space-y-4" noValidate>
          {editing && (
            <div className="rounded-2xl border border-border bg-surface-2/50 p-4 text-sm">
              <p className="font-bold text-text">Dr. {editing.doctorName}</p>
              <p className="mt-0.5 text-xs text-muted">
                {formatRelativeDay(editing.date)} at {formatTime(editing.time)}
              </p>
            </div>
          )}

          {editError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{editError}</span>
            </div>
          )}

          <div>
            <label htmlFor="edit-reason" className="label">
              Reason for your visit
            </label>
            <textarea
              id="edit-reason"
              rows={4}
              maxLength={500}
              value={editReason}
              onChange={(event) => {
                setEditReason(event.target.value);
                if (editError) setEditError("");
              }}
              className="input resize-y leading-relaxed"
            />
            <div className="mt-1.5 flex justify-between text-xs text-muted">
              <span>At least 5 characters.</span>
              <span>{editReason.length}/500</span>
            </div>
          </div>
        </form>
      </Modal>

      {/* ---------- Cancel / delete confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => {
          if (!confirmBusy) setConfirm(null);
        }}
        onConfirm={runConfirm}
        loading={confirmBusy}
        title={
          confirm?.type === "cancel"
            ? "Cancel this appointment?"
            : "Remove from your history?"
        }
        message={
          confirm?.type === "cancel"
            ? "Your time slot will be released for other patients and the doctor will be notified. If you already paid, contact support to request a refund."
            : "This permanently removes the cancelled or declined appointment from your history. This action cannot be undone."
        }
        confirmLabel={confirm?.type === "cancel" ? "Cancel appointment" : "Delete permanently"}
        cancelLabel={confirm?.type === "cancel" ? "Keep appointment" : "Keep it"}
        danger
      />

      {/* ---------- Write / edit review ---------- */}
      <ReviewModal
        open={Boolean(reviewTarget)}
        appointment={reviewTarget || undefined}
        review={
          reviewTarget
            ? reviewsByAppointment.get(String(reviewTarget._id)) || null
            : null
        }
        onClose={() => setReviewTarget(null)}
        onSaved={() => {
          reloadReviews();
          reload();
        }}
      />
    </div>
  );
}
