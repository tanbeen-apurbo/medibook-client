"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  Avatar,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  StatusBadge,
} from "@/components/ui/Primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { FilterChip, PageHeader, StatCard } from "@/components/dashboard/Widgets";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch, buildQuery } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import {
  formatCurrency,
  formatDateTime,
  formatShortDate,
  formatTime,
} from "@/lib/format";

const STATUS_TABS = ["all", "paid", "pending", "failed", "refunded"];

const STATUS_TAB_LABELS = {
  all: "All",
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "amount_desc", label: "Amount: high to low" },
  { value: "amount_asc", label: "Amount: low to high" },
];

const PAGE_SIZE = 10;

export default function AdminPaymentsPage() {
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
    () => apiFetch(`/api/admin/payments${query}`),
    [query],
  );

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  // Totals come from the API (all payments, not just the current page/filter).
  const totalsByStatus = useMemo(() => {
    const map = {};
    (data?.totals || []).forEach((entry) => {
      map[entry.status] = entry.total;
    });
    return map;
  }, [data]);

  const activeFilters = status !== "all" || search !== "" || sort !== "newest";

  const clearFilters = () => {
    setStatus("all");
    setSearchInput("");
    setSearch("");
    setSort("newest");
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------- Refund (confirm dialog) ----------
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundBusy, setRefundBusy] = useState(false);

  const runRefund = async () => {
    if (!refundTarget || refundBusy) return;
    setRefundBusy(true);

    try {
      const result = await apiFetch(`/api/admin/payments/${refundTarget._id}/refund`, {
        method: "POST",
      });
      toast(result?.message || "Payment refunded.", "success");
      setRefundTarget(null);
      reload({ silent: true });
    } catch (err) {
      toast(err?.message || "Could not refund the payment.", "error");
    } finally {
      setRefundBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Payments"
        description="Track every Stripe checkout on MediBook, open receipts and refund paid consultations."
        actions={
          <button
            type="button"
            onClick={() => reload()}
            className="icon-btn"
            aria-label="Refresh payments"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading && data ? "animate-spin" : ""}`} />
          </button>
        }
      />

      {/* ---------- Summary cards ---------- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading && !data ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card space-y-3 p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))
        ) : (
          <>
            <StatCard
              label="Paid"
              value={formatCurrency(totalsByStatus.paid || 0)}
              hint="Collected from patients"
              icon={Wallet}
              tone="gold"
            />
            <StatCard
              label="Pending"
              value={formatCurrency(totalsByStatus.pending || 0)}
              hint="Checkouts not completed yet"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Refunded"
              value={formatCurrency(totalsByStatus.refunded || 0)}
              hint="Returned to patients"
              icon={RotateCcw}
              tone="violet"
            />
            <StatCard
              label="Failed"
              value={formatCurrency(totalsByStatus.failed || 0)}
              hint="Unsuccessful payment attempts"
              icon={XCircle}
              tone="rose"
            />
          </>
        )}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-sm leading-relaxed text-text-soft">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
        <p>
          Payments are processed by Stripe. Refunds for real card payments are sent back through
          Stripe; demo payments created by the seeder are marked as refunded instantly so you can
          try the full workflow without moving real money.
        </p>
      </div>

      {/* ---------- Toolbar ---------- */}
      <div className="card mt-5 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search patient, doctor or session id"
              aria-label="Search payments"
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
              aria-label="Sort payments"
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
            <FilterChip
              key={tab}
              active={status === tab}
              onClick={() => {
                setStatus(tab);
                setPage(1);
              }}
            >
              {STATUS_TAB_LABELS[tab]}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mt-5">
        {loading && !data ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card flex items-center gap-4 p-5">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </div>
        ) : error && !data ? (
          <ErrorState
            title="We could not load payments"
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
                {total === 1 ? "payment" : "payments"}
              </p>
            )}

            {items.length === 0 && !loading ? (
              <EmptyState
                icon={ReceiptText}
                title="No payments found"
                description={
                  activeFilters
                    ? "Nothing matches these filters. Try another status or clear your search."
                    : "Payments will appear here as soon as patients start checking out with Stripe."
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
                {items.map((payment) => {
                  const id = String(payment._id);
                  const isPaid = payment.status === "paid";
                  const isRefunded = payment.status === "refunded";

                  return (
                    <article
                      key={id}
                      className="card p-5 transition-all duration-300 hover:border-border-strong hover:shadow-lift sm:p-6"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        {/* People */}
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          <Avatar name={payment.patientName} size="md" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-sm font-bold text-text">
                                {payment.patientName}
                              </h3>
                              <StatusBadge status={payment.status} />
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted">
                              {payment.patientEmail}
                            </p>
                            <p className="mt-1.5 text-sm text-text-soft">
                              <span className="font-semibold">Dr. {payment.doctorName}</span>
                              <span className="text-muted">
                                {" "}
                                · {formatShortDate(payment.appointmentDate)} at{" "}
                                {formatTime(payment.appointmentTime)}
                              </span>
                            </p>
                            <p className="mt-1.5 truncate font-mono text-[11px] text-muted">
                              {payment.sessionId || "No Stripe session yet"}
                            </p>
                          </div>
                        </div>

                        {/* Amount + dates */}
                        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 lg:shrink-0 lg:justify-end">
                          <div className="text-left lg:text-right">
                            <p className="font-display text-2xl font-semibold leading-none text-text">
                              {formatCurrency(payment.amount, payment.currency)}
                            </p>
                            <p className="mt-1.5 text-[11px] font-medium text-muted">
                              {payment.paidAt
                                ? `Paid ${formatDateTime(payment.paidAt)}`
                                : payment.refundedAt
                                  ? `Refunded ${formatDateTime(payment.refundedAt)}`
                                  : `Created ${formatDateTime(payment.createdAt)}`}
                            </p>
                            {isRefunded && payment.paidAt && (
                              <p className="mt-0.5 text-[11px] font-medium text-muted">
                                Refunded {formatDateTime(payment.refundedAt)}
                              </p>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex flex-wrap items-center gap-2">
                            {(isPaid || isRefunded) && (
                              <Link
                                href={`/payment/receipt/${id}`}
                                className="btn btn-outline btn-sm"
                              >
                                <ReceiptText className="h-3.5 w-3.5" />
                                Receipt
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            )}

                            {isPaid && (
                              <button
                                type="button"
                                onClick={() => setRefundTarget(payment)}
                                className="btn btn-soft btn-sm"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Refund
                              </button>
                            )}
                          </div>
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

      {/* ---------- Refund confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(refundTarget)}
        onClose={() => {
          if (!refundBusy) setRefundTarget(null);
        }}
        onConfirm={runRefund}
        loading={refundBusy}
        title={
          refundTarget
            ? `Refund ${formatCurrency(refundTarget.amount, refundTarget.currency)} to ${refundTarget.patientName}?`
            : "Refund this payment?"
        }
        message={
          refundTarget?.seeded
            ? "This is a demo payment, so no real money moves. The payment and its appointment will be marked as refunded so you can see the full refund workflow."
            : "The payment will be refunded through Stripe and both the payment and its appointment will be marked as refunded. The patient will be notified. This cannot be undone."
        }
        confirmLabel="Refund payment"
        cancelLabel="Keep payment"
        danger
      />
    </div>
  );
}
