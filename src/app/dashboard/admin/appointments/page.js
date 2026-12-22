"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  CalendarX,
  CheckCheck,
  Clock,
  CreditCard,
  MapPin,
  RefreshCw,
  Search,
  Stethoscope,
  UserRound,
  XCircle,
} from "lucide-react";
import {
  Avatar,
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

const PAYMENT_OPTIONS = [
  { value: "all", label: "Any payment status" },
  { value: "pending", label: "Payment pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Payment failed" },
  { value: "refunded", label: "Refunded" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest bookings first" },
  { value: "date_asc", label: "Visit date: soonest" },
  { value: "date_desc", label: "Visit date: latest" },
  { value: "oldest", label: "Oldest bookings first" },
];

const PAGE_SIZE = 10;

export default function AdminAppointmentsPage() {
  const { toast } = useToast();

  // ---------- Filters ----------
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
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
    () => buildQuery({ status, paymentStatus, search, sort, page, limit: PAGE_SIZE }),
    [status, paymentStatus, search, sort, page],
  );

  const { data, loading, error, reload } = useApiData(
    () => apiFetch(`/api/admin/appointments${query}`),
    [query],
  );

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const activeFilters =
    status !== "all" || paymentStatus !== "all" || search !== "" || sort !== "newest";

  const clearFilters = () => {
    setStatus("all");
    setPaymentStatus("all");
    setSearchInput("");
    setSearch("");
    setSort("newest");
    setPage(1);
  };

  // A ticking clock lets "Complete visit" appear once the appointment time has passed.
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);

  const isPastVisit = (appointment) => {
    if (!now) return false;
    return new Date(`${appointment.date}T${appointment.time}:00`).getTime() <= now;
  };

  // ---------- Actions ----------
  const [busyKey, setBusyKey] = useState(null); // e.g. "abc123:approved"
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  // Approve / complete (no confirmation needed).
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
      reload({ silent: true });
    } catch (err) {
      toast(err?.message || "Could not update the appointment.", "error");
      reload({ silent: true });
    } finally {
      setBusyKey(null);
    }
  };

  // Cancel (with confirmation). Admins can cancel any pending or approved visit.
  const runCancel = async () => {
    if (!cancelTarget || cancelBusy) return;
    setCancelBusy(true);

    try {
      const result = await apiFetch(`/api/appointments/${cancelTarget._id}/cancel`, {
        method: "PATCH",
      });
      toast(result?.message || "Appointment cancelled.", "success");
      setCancelTarget(null);
      reload({ silent: true });
    } catch (err) {
      toast(err?.message || "Could not cancel the appointment.", "error");
    } finally {
      setCancelBusy(false);
    }
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Appointments"
        description="Every booking on MediBook. Search by patient or doctor, filter by status, and step in when a visit needs to be cancelled, approved or completed."
        actions={
          <button
            type="button"
            onClick={() => reload()}
            className="icon-btn"
            aria-label="Refresh appointments"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading && data ? "animate-spin" : ""}`} />
          </button>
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
              placeholder="Search patient, doctor or specialty"
              aria-label="Search appointments"
              className="input pl-11"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by payment status"
              className="select !w-auto min-w-[180px] !rounded-full !py-2.5 !text-xs !font-semibold"
            >
              {PAYMENT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              aria-label="Sort appointments"
              className="select !w-auto min-w-[195px] !rounded-full !py-2.5 !text-xs !font-semibold"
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
              onClick={() => {
                setStatus(tab);
                setPage(1);
              }}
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
            title="We could not load appointments"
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
                    ? "Nothing matches these filters. Try another status, payment state or clear your search."
                    : "No patient has booked an appointment yet."
                }
                action={
                  activeFilters ? (
                    <button type="button" onClick={clearFilters} className="btn btn-outline">
                      Clear filters
                    </button>
                  ) : null
                }
              />
            ) : (
              <div className="space-y-4">
                {items.map((appointment) => {
                  const id = String(appointment._id);
                  const isPending = appointment.status === "pending";
                  const isApproved = appointment.status === "approved";
                  const isPaid = appointment.paymentStatus === "paid";

                  const canApprove = isPending && isPaid;
                  const canComplete = isApproved && isPastVisit(appointment);
                  const canCancel = isPending || isApproved;

                  const approving = busyKey === `${id}:approved`;
                  const completing = busyKey === `${id}:completed`;
                  const anyBusy = Boolean(busyKey);

                  return (
                    <article
                      key={id}
                      className="card p-5 transition-all duration-300 hover:border-border-strong hover:shadow-lift sm:p-6"
                    >
                      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
                        {/* Date tile */}
                        <div className="flex w-full shrink-0 items-center gap-4 xl:w-auto xl:flex-col xl:gap-1.5">
                          <div className="grid w-16 place-items-center rounded-2xl border border-brand/25 bg-brand/10 py-2.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-strong">
                              {formatShortDate(appointment.date).split(" ")[0]}
                            </span>
                            <span className="font-display text-2xl font-semibold leading-none text-text">
                              {formatShortDate(appointment.date).split(" ")[1]}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-muted xl:text-center">
                            {formatRelativeDay(appointment.date)}
                          </span>
                        </div>

                        {/* Main info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
                              <span className="inline-flex items-center gap-2">
                                <Avatar name={appointment.patientName} size="sm" />
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-bold text-text">
                                    {appointment.patientName}
                                  </span>
                                  <span className="block truncate text-xs text-muted">
                                    {appointment.patientEmail}
                                  </span>
                                </span>
                              </span>
                              <span className="hidden items-center gap-1.5 text-sm text-text-soft sm:inline-flex">
                                <Stethoscope className="h-4 w-4 text-brand" />
                                Dr. {appointment.doctorName}
                                {appointment.specialization && (
                                  <span className="text-muted">
                                    · {appointment.specialization}
                                  </span>
                                )}
                              </span>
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

                          {/* On small screens the doctor line sits under the patient */}
                          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-soft sm:hidden">
                            <Stethoscope className="h-4 w-4 text-brand" />
                            Dr. {appointment.doctorName}
                            {appointment.specialization && (
                              <span className="text-muted">· {appointment.specialization}</span>
                            )}
                          </p>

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
                            {appointment.hospital && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-brand" />
                                {appointment.hospital}
                              </span>
                            )}
                          </div>

                          {appointment.reason && (
                            <div className="mt-4 rounded-2xl border border-border bg-surface-2/50 p-3.5">
                              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                                Reason for the visit
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-text-soft">
                                {appointment.reason}
                              </p>
                            </div>
                          )}

                          {appointment.status === "cancelled" && appointment.cancelledBy && (
                            <p className="mt-3.5 flex items-center gap-1.5 text-xs text-muted">
                              <UserRound className="h-3.5 w-3.5 text-brand" />
                              Cancelled by {appointment.cancelledBy}
                              {appointment.cancelledBy === "admin" ? " (administrator)" : ""}.
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2 xl:w-44 xl:shrink-0 xl:flex-col xl:items-stretch">
                          {canApprove && (
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment, "approved")}
                              disabled={anyBusy}
                              className="btn btn-primary btn-sm"
                            >
                              {approving ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <CalendarCheck className="h-3.5 w-3.5" />
                              )}
                              {approving ? "Approving…" : "Approve"}
                            </button>
                          )}

                          {canComplete && (
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment, "completed")}
                              disabled={anyBusy}
                              className="btn btn-success btn-sm"
                            >
                              {completing ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCheck className="h-3.5 w-3.5" />
                              )}
                              {completing ? "Completing…" : "Mark completed"}
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(appointment)}
                              disabled={anyBusy}
                              className="btn btn-outline btn-sm !text-rose-600 hover:!border-rose-500/50 hover:!bg-rose-500/10 hover:!text-rose-700 dark:!text-rose-400 dark:hover:!text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          )}

                          {isPending && !isPaid && (
                            <p className="hidden rounded-2xl border border-dashed border-border px-3 py-2 text-center text-[11px] leading-relaxed text-muted xl:block">
                              Waiting for the patient to pay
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

      {/* ---------- Cancel confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => {
          if (!cancelBusy) setCancelTarget(null);
        }}
        onConfirm={runCancel}
        loading={cancelBusy}
        title="Cancel this appointment?"
        message={
          cancelTarget?.paymentStatus === "paid"
            ? "The time slot will be released for other patients and both the patient and doctor will be notified. The payment is not refunded automatically — issue a refund from the Payments page after cancelling."
            : "The time slot will be released for other patients and the patient and doctor will be notified. This cannot be undone."
        }
        confirmLabel="Cancel appointment"
        cancelLabel="Keep appointment"
        danger
      />
    </div>
  );
}
