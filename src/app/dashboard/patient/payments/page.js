"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  CreditCard,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  Pagination,
  Spinner,
  StatusBadge,
  TableSkeleton,
} from "@/components/ui/Primitives";
import { PageHeader } from "@/components/dashboard/Widgets";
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

const TAB_LABELS = {
  all: "All",
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const PAGE_SIZE = 8;

export default function PatientPaymentsPage() {
  const { toast } = useToast();

  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [payingId, setPayingId] = useState(null);

  // Debounce the search box.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useMemo(
    () => buildQuery({ status, search, page, limit: PAGE_SIZE }),
    [status, search, page],
  );

  const { data, loading, error, reload } = useApiData(
    () => apiFetch(`/api/payments/my${query}`),
    [query],
  );

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const activeFilters = status !== "all" || search !== "";

  const clearFilters = () => {
    setStatus("all");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  // Continue an unpaid payment using its appointment id.
  const handlePay = async (payment) => {
    if (payingId || !payment.appointmentId) return;
    setPayingId(payment._id);

    try {
      const checkout = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ appointmentId: payment.appointmentId }),
      });

      if (!checkout?.checkoutUrl) {
        throw new Error("Stripe did not return a checkout link. Please try again.");
      }

      window.location.assign(checkout.checkoutUrl);
    } catch (err) {
      toast(err?.message || "We could not start the payment. Please try again.", "error");
      setPayingId(null);
      reload({ silent: true });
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
        title="Payments & receipts"
        description="Every consultation payment in one place — settle pending visits and keep receipts for your records."
        actions={
          <>
            <button
              type="button"
              onClick={() => reload()}
              className="icon-btn"
              aria-label="Refresh payments"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading && data ? "animate-spin" : ""}`} />
            </button>
            <Link href="/dashboard/patient/appointments" className="btn btn-outline">
              <CalendarDays className="h-4 w-4" />
              My appointments
            </Link>
          </>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-sm leading-relaxed text-text-soft">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
        <p>
          Payments are processed securely by Stripe. An appointment is confirmed by your doctor
          once its payment shows as <span className="font-bold text-text">Paid</span>. If you
          cancel a checkout, nothing is charged.
        </p>
      </div>

      {/* ---------- Toolbar ---------- */}
      <div className="card p-4 sm:p-5">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search doctor or Stripe session"
            aria-label="Search payments"
            className="input pl-11"
          />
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
              className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold transition-all duration-200 ${
                status === tab
                  ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                  : "border-border bg-surface text-text-soft hover:border-brand hover:text-brand-strong"
              }`}
            >
              {TAB_LABELS[tab]}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mt-5">
        {loading && !data ? (
          <TableSkeleton rows={5} />
        ) : error && !data ? (
          <ErrorState
            title="We could not load your payments"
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

            {!loading && !error && total > 0 && (
              <p className="mb-4 text-sm text-muted">
                Showing{" "}
                <span className="font-bold text-text">
                  {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)}
                </span>{" "}
                of <span className="font-bold text-text">{total}</span>{" "}
                {total === 1 ? "payment" : "payments"}
              </p>
            )}

            {items.length === 0 && !loading ? (
              <EmptyState
                icon={CreditCard}
                title={activeFilters ? "No payments match these filters" : "No payments yet"}
                description={
                  activeFilters
                    ? "Try another status or clear your search to see more payments."
                    : "When you pay for an appointment with Stripe, the payment and its receipt will appear here."
                }
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    {activeFilters && (
                      <button type="button" onClick={clearFilters} className="btn btn-outline">
                        Clear filters
                      </button>
                    )}
                    <Link href="/dashboard/patient/appointments" className="btn btn-primary">
                      Go to my appointments
                    </Link>
                  </div>
                }
              />
            ) : (
              items.length > 0 && (
                <>
                  {/* Desktop table */}
                  <div className="table-wrap hidden md:block">
                    <table className="table-base">
                      <thead>
                        <tr>
                          <th>Doctor &amp; visit</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((payment) => {
                          const canPay = ["pending", "failed"].includes(payment.status);
                          return (
                            <tr key={String(payment._id)}>
                              <td>
                                <p className="font-bold text-text">Dr. {payment.doctorName}</p>
                                <p className="mt-0.5 text-xs text-muted">
                                  {formatShortDate(payment.appointmentDate)} at{" "}
                                  {formatTime(payment.appointmentTime)}
                                </p>
                                {payment.sessionId && (
                                  <p className="mt-1 max-w-[200px] truncate font-mono text-[10px] text-muted">
                                    {payment.sessionId}
                                  </p>
                                )}
                              </td>
                              <td>
                                <p className="font-display text-lg font-semibold leading-none text-text">
                                  {formatCurrency(payment.amount, payment.currency)}
                                </p>
                              </td>
                              <td>
                                <StatusBadge
                                  status={payment.status}
                                  label={
                                    payment.status === "pending" ? "Payment pending" : undefined
                                  }
                                />
                              </td>
                              <td>
                                <p className="text-sm font-semibold text-text">
                                  {formatDateTime(payment.paidAt || payment.createdAt)}
                                </p>
                                <p className="mt-0.5 text-xs text-muted">
                                  {payment.paidAt ? "Paid" : "Created"}
                                </p>
                              </td>
                              <td>
                                <div className="flex justify-end gap-2">
                                  {canPay && (
                                    <button
                                      type="button"
                                      onClick={() => handlePay(payment)}
                                      disabled={payingId === payment._id}
                                      className="btn btn-primary btn-sm"
                                    >
                                      {payingId === payment._id ? (
                                        <Spinner className="h-3.5 w-3.5" />
                                      ) : (
                                        <CreditCard className="h-3.5 w-3.5" />
                                      )}
                                      {payment.status === "failed" ? "Retry payment" : "Pay now"}
                                    </button>
                                  )}
                                  <Link
                                    href={`/payment/receipt/${payment._id}`}
                                    className="btn btn-outline btn-sm"
                                  >
                                    <ReceiptText className="h-3.5 w-3.5" />
                                    Receipt
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="space-y-3 md:hidden">
                    {items.map((payment) => {
                      const canPay = ["pending", "failed"].includes(payment.status);
                      return (
                        <article key={String(payment._id)} className="card p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate font-bold text-text">
                                Dr. {payment.doctorName}
                              </p>
                              <p className="mt-0.5 text-xs text-muted">
                                {formatShortDate(payment.appointmentDate)} at{" "}
                                {formatTime(payment.appointmentTime)}
                              </p>
                            </div>
                            <StatusBadge
                              status={payment.status}
                              label={
                                payment.status === "pending" ? "Payment pending" : undefined
                              }
                            />
                          </div>

                          <div className="mt-4 flex items-end justify-between gap-3 border-t border-border pt-4">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                                Amount
                              </p>
                              <p className="font-display text-2xl font-semibold leading-none text-text">
                                {formatCurrency(payment.amount, payment.currency)}
                              </p>
                            </div>
                            <p className="text-right text-xs text-muted">
                              {formatDateTime(payment.paidAt || payment.createdAt)}
                              <span className="block">
                                {payment.paidAt ? "Paid" : "Created"}
                              </span>
                            </p>
                          </div>

                          <div className="mt-4 flex flex-col gap-2">
                            {canPay && (
                              <button
                                type="button"
                                onClick={() => handlePay(payment)}
                                disabled={payingId === payment._id}
                                className="btn btn-primary w-full"
                              >
                                {payingId === payment._id ? (
                                  <Spinner className="h-4 w-4" />
                                ) : (
                                  <CreditCard className="h-4 w-4" />
                                )}
                                {payment.status === "failed" ? "Retry payment" : "Pay now"}
                              </button>
                            )}
                            <Link
                              href={`/payment/receipt/${payment._id}`}
                              className="btn btn-outline w-full"
                            >
                              <ReceiptText className="h-4 w-4" />
                              View receipt
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )
            )}

            {totalPages > 1 && (
              <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
            )}

            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
              <Clock className="h-3.5 w-3.5" />
              Payment records update automatically after Stripe confirms your checkout.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
