"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  CalendarX,
  Check,
  CheckCheck,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  MessageSquareQuote,
  RefreshCw,
  Search,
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
import { ConfirmDialog } from "@/components/ui/Modal";
import { PageHeader } from "@/components/dashboard/Widgets";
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

const STATUS_TABS = ["all", "pending", "approved", "completed", "declined", "cancelled"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest requests first" },
  { value: "date_asc", label: "Visit date: soonest" },
  { value: "date_desc", label: "Visit date: latest" },
  { value: "oldest", label: "Oldest requests first" },
];

const PAGE_SIZE = 8;

export default function DoctorAppointmentsPage() {
  const { toast } = useToast();

  // ---------- Filters ----------
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // Debounce the search box so we don't call the API on every keystroke.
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
    () => apiFetch(`/api/doctors/me/appointments${query}`),
    [query],
  );

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  // A ticking clock lets the "Complete visit" button appear as soon as the
  // appointment time has passed, without needing a page refresh.
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);

  // ---------- Action state ----------
  const [busyKey, setBusyKey] = useState(null); // e.g. "abc123:approved"
  const [declining, setDeclining] = useState(null); // appointment to decline
  const [declineBusy, setDeclineBusy] = useState(false);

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

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------- Approve / complete ----------
  const updateStatus = async (appointment, nextStatus) => {
    const key = `${appointment._id}:${nextStatus}`;
    if (busyKey) return;
    setBusyKey(key);

    try {
      const result = await apiFetch(`/api/appointments/${appointment._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast(result?.message || `Appointment ${nextStatus}.`, "success");
      reload();
    } catch (err) {
      toast(err?.message || "Could not update the appointment.", "error");
      // If the slot or status changed elsewhere, refresh so the card is accurate.
      reload({ silent: true });
    } finally {
      setBusyKey(null);
    }
  };

  // ---------- Decline (confirm dialog) ----------
  const runDecline = async () => {
    if (!declining || declineBusy) return;
    setDeclineBusy(true);

    try {
      const result = await apiFetch(`/api/appointments/${declining._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "declined" }),
      });
      toast(result?.message || "Appointment declined.", "success");
      setDeclining(null);
      reload();
    } catch (err) {
      toast(err?.message || "Could not decline the appointment.", "error");
    } finally {
      setDeclineBusy(false);
    }
  };

  // A visit can be completed only when it is approved and its time has passed.
  const isPastVisit = (appointment) => {
    if (!now) return false;
    const visitTime = new Date(`${appointment.date}T${appointment.time}:00`).getTime();
    return visitTime <= now;
  };

  return (
    <div>
      <PageHeader
        eyebrow="Doctor dashboard"
        title="Appointments"
        description="Review patient requests, confirm paid bookings and mark finished visits as complete."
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
            <Link href="/dashboard/doctor/availability" className="btn btn-outline">
              <CalendarDays className="h-4 w-4" />
              Manage availability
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
              placeholder="Search patient name or email"
              aria-label="Search appointments by patient"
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
              className="select !w-auto min-w-[200px] !rounded-full !py-2.5 !text-xs !font-semibold"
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
                    : "No patient has booked you yet. Make sure your profile is verified and your availability is up to date so patients can find you."
                }
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    {activeFilters && (
                      <button type="button" onClick={clearFilters} className="btn btn-outline">
                        Clear filters
                      </button>
                    )}
                    <Link href="/dashboard/doctor/availability" className="btn btn-primary">
                      Update availability
                    </Link>
                  </div>
                }
              />
            ) : (
              <div className="space-y-4">
                {items.map((appointment) => {
                  const id = String(appointment._id);
                  const isPending = appointment.status === "pending";
                  const isApproved = appointment.status === "approved";
                  const isPaid = appointment.paymentStatus === "paid";
                  const isRefunded = appointment.paymentStatus === "refunded";
                  const paid = isPaid || isRefunded;

                  // Approve: only while pending AND the patient has paid.
                  const canApprove = isPending && isPaid;
                  // Decline: pending or approved.
                  const canDecline = isPending || isApproved;
                  // Complete: approved and the visit time has passed.
                  const canComplete = isApproved && isPastVisit(appointment);
                  const awaitingPayment = isPending && appointment.paymentStatus !== "paid";
                  const waitingForVisitTime =
                    isApproved && now > 0 && !isPastVisit(appointment);
                  const declinedAfterPayment =
                    appointment.status === "declined" && isPaid;

                  const approving = busyKey === `${id}:approved`;
                  const completing = busyKey === `${id}:completed`;

                  return (
                    <article
                      key={id}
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
                                {appointment.patientName}
                              </h3>
                              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                <a
                                  href={`mailto:${appointment.patientEmail}`}
                                  className="inline-flex items-center gap-1.5 font-medium text-brand-strong underline-offset-4 hover:underline"
                                >
                                  <Mail className="h-3.5 w-3.5" />
                                  {appointment.patientEmail}
                                </a>
                                {appointment.hospital && (
                                  <>
                                    <span className="hidden h-3.5 w-px bg-border-strong sm:block" />
                                    <span className="inline-flex items-center gap-1 font-medium text-muted">
                                      <MapPin className="h-3.5 w-3.5 text-brand" />
                                      {appointment.hospital}
                                    </span>
                                  </>
                                )}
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
                              {formatCurrency(appointment.fee)} consultation
                            </span>
                          </div>

                          {appointment.reason && (
                            <div className="mt-4 rounded-2xl border border-border bg-surface-2/50 p-3.5">
                              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                                <MessageSquareQuote className="h-3.5 w-3.5 text-brand" />
                                Patient&apos;s reason for the visit
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-text-soft">
                                {appointment.reason}
                              </p>
                            </div>
                          )}

                          {/* Friendly explanation of what happens next */}
                          {awaitingPayment && (
                            <p className="mt-3.5 flex items-start gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                              <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                Waiting for the patient to complete payment. You can approve this
                                request once it is marked as paid.
                              </span>
                            </p>
                          )}

                          {waitingForVisitTime && (
                            <p className="mt-3.5 flex items-start gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-700 dark:text-emerald-300">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                Confirmed. You can mark this visit as completed after{" "}
                                {formatRelativeDay(appointment.date)} at{" "}
                                {formatTime(appointment.time)}.
                              </span>
                            </p>
                          )}

                          {declinedAfterPayment && (
                            <p className="mt-3.5 flex items-start gap-2 rounded-2xl border border-violet-500/25 bg-violet-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-violet-700 dark:text-violet-300">
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                This paid appointment was declined. Ask an administrator to issue
                                a refund from the payments dashboard.
                              </span>
                            </p>
                          )}

                          {appointment.status === "completed" && (
                            <p className="mt-3.5 flex items-center gap-1.5 text-xs text-muted">
                              <CheckCheck className="h-3.5 w-3.5 text-brand" />
                              Visit completed. The patient can now leave a review.
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2 lg:w-44 lg:shrink-0 lg:flex-col lg:items-stretch">
                          {canApprove && (
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment, "approved")}
                              disabled={Boolean(busyKey)}
                              className="btn btn-primary btn-sm"
                            >
                              {approving ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <CalendarCheck className="h-3.5 w-3.5" />
                              )}
                              {approving ? "Approving…" : "Approve request"}
                            </button>
                          )}

                          {canComplete && (
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment, "completed")}
                              disabled={Boolean(busyKey)}
                              className="btn btn-success btn-sm"
                            >
                              {completing ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCheck className="h-3.5 w-3.5" />
                              )}
                              {completing ? "Completing…" : "Complete visit"}
                            </button>
                          )}

                          {canDecline && (
                            <button
                              type="button"
                              onClick={() => setDeclining(appointment)}
                              disabled={Boolean(busyKey)}
                              className="btn btn-outline btn-sm !text-rose-600 hover:!border-rose-500/50 hover:!bg-rose-500/10 hover:!text-rose-700 dark:!text-rose-400 dark:hover:!text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Decline
                            </button>
                          )}

                          {isPending && !paid && (
                            <p className="hidden rounded-2xl border border-dashed border-border px-3 py-2 text-center text-[11px] leading-relaxed text-muted lg:block">
                              Approval unlocks after payment
                            </p>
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

      {/* ---------- Decline confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(declining)}
        onClose={() => {
          if (!declineBusy) setDeclining(null);
        }}
        onConfirm={runDecline}
        loading={declineBusy}
        title="Decline this appointment?"
        message={
          declining?.paymentStatus === "paid"
            ? "The time slot will be released for other patients. Because the patient already paid, ask an administrator to refund the payment."
            : "The time slot will be released for other patients and the patient will be notified. This cannot be undone."
        }
        confirmLabel="Decline appointment"
        cancelLabel="Keep it"
        danger
      />
    </div>
  );
}
