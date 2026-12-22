"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Printer,
  ReceiptText,
  Stethoscope,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Logo } from "@/components/layout/Logo";
import {
  EmptyState,
  ErrorState,
  Skeleton,
  StatusBadge,
} from "@/components/ui/Primitives";
import { apiFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";

function formatTimestamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function Row({ label, children, mono = false }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-muted">
        {label}
      </dt>
      <dd
        className={`text-sm font-semibold text-text sm:text-right ${
          mono ? "break-all font-mono text-xs font-medium leading-relaxed" : ""
        }`}
      >
        {children}
      </dd>
    </div>
  );
}

export function ReceiptClient() {
  const { id } = useParams();

  const { data, loading, error, reload } = useApiData(
    () => apiFetch(`/api/payments/${id}/receipt`),
    [id],
  );

  const payment = data?.payment || null;
  const appointment = data?.appointment || null;

  const handlePrint = () => window.print();

  const actions = (
    <div className="print-hidden mb-6 flex flex-wrap items-center justify-between gap-3">
      <Link href="/dashboard/patient/payments" className="btn btn-ghost">
        <ArrowLeft className="h-4 w-4" />
        Back to payments
      </Link>
      {payment && (
        <button type="button" onClick={handlePrint} className="btn btn-primary">
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </button>
      )}
    </div>
  );

  // ---------- Loading ----------
  if (loading && !payment) {
    return (
      <>
        <Navbar />
        <main className="container-page py-10">
          <div className="mx-auto max-w-3xl">
            <Skeleton className="mb-6 h-10 w-52 rounded-full" />
            <div className="card space-y-4 p-8">
              <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-36" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="mt-6 h-8 w-56" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-8 h-24 w-full rounded-2xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ---------- Error ----------
  if (error && !payment) {
    return (
      <>
        <Navbar />
        <main className="container-page py-16">
          <div className="mx-auto max-w-2xl">
            <ErrorState
              title="We could not load this receipt"
              message={error}
              onRetry={() => reload()}
            />
            <div className="mt-6 text-center">
              <Link href="/dashboard/patient/payments" className="btn btn-outline">
                <ArrowLeft className="h-4 w-4" />
                Back to payments
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!payment) {
    return (
      <>
        <Navbar />
        <main className="container-page py-16">
          <div className="mx-auto max-w-2xl">
            <EmptyState
              icon={ReceiptText}
              title="Receipt not found"
              description="This payment may not exist, or you may not have permission to view it."
              action={
                <Link href="/dashboard/patient/payments" className="btn btn-primary">
                  Go to my payments
                </Link>
              }
            />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const receiptNumber = `MB-${String(payment._id).slice(-8).toUpperCase()}`;
  const isPaid = payment.status === "paid";
  const total = Number(payment.amount) || 0;

  return (
    <>
      <div className="print-hidden">
        <Navbar />
      </div>

      <main className="relative overflow-hidden pb-16 pt-8">
        <div aria-hidden="true" className="print-hidden pointer-events-none absolute inset-x-0 top-0 -z-10 h-80">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
          <div className="absolute left-1/2 top-[-220px] h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
        </div>

        <div className="container-page">
          <div className="mx-auto w-full max-w-3xl">
            {actions}

            <article className="print-sheet card overflow-hidden animate-fade-up">
              {/* Header */}
              <header className="relative overflow-hidden border-b border-border gradient-soft px-6 py-7 dark:bg-none dark:bg-surface-2 sm:px-9 sm:py-8">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dots opacity-60" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Logo />
                    <p className="mt-3 max-w-xs text-xs leading-relaxed text-text-soft">
                      Modern care, booked in minutes. Thank you for choosing
                      MediBook for your health.
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-strong">
                      Payment receipt
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold leading-tight text-text">
                      {receiptNumber}
                    </p>
                    <div className="mt-2 sm:flex sm:justify-end">
                      <StatusBadge status={payment.status} />
                    </div>
                  </div>
                </div>
              </header>

              <div className="px-6 py-7 sm:px-9 sm:py-8">
                {/* Billed to / Visit */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                      Billed to
                    </p>
                    <p className="mt-1.5 text-base font-bold text-text">{payment.patientName}</p>
                    <p className="mt-0.5 text-sm text-muted">{payment.patientEmail}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                      Issued on
                    </p>
                    <p className="mt-1.5 text-base font-bold text-text">
                      {formatTimestamp(payment.paidAt || payment.createdAt)}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">
                      Receipt #{receiptNumber}
                    </p>
                  </div>
                </div>

                {/* Visit summary */}
                <section className="mt-7 rounded-3xl border border-border bg-surface-2/40 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl gradient-primary text-[#1f1707]">
                        <Stethoscope className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-display text-xl font-semibold leading-tight text-text">
                          Dr. {payment.doctorName}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <BadgeCheck className="h-3.5 w-3.5 text-brand-strong" />
                            {appointment?.specialization || "Specialist consultation"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-brand" />
                            {appointment?.hospital || "MediBook clinic"}
                          </span>
                        </p>
                      </div>
                    </div>
                    {appointment?.status && (
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                          Visit status
                        </p>
                        <div className="mt-1.5">
                          <StatusBadge status={appointment.status} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-sm font-semibold text-text-soft">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-brand" />
                      {formatDate(payment.appointmentDate || appointment?.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-brand" />
                      {formatTime(payment.appointmentTime || appointment?.time)}
                    </span>
                  </div>
                </section>

                {/* Line items */}
                <section className="mt-7">
                  <div className="hidden grid-cols-[1fr_auto] gap-4 border-b border-border pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted sm:grid">
                    <span>Description</span>
                    <span>Amount</span>
                  </div>

                  <div className="flex items-start justify-between gap-4 border-b border-border py-4">
                    <div>
                      <p className="text-sm font-bold text-text">
                        Consultation with Dr. {payment.doctorName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {appointment?.specialization || "Specialist visit"} ·{" "}
                        {formatDate(payment.appointmentDate || appointment?.date)} at{" "}
                        {formatTime(payment.appointmentTime || appointment?.time)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-text">
                      {formatCurrency(total, payment.currency)}
                    </p>
                  </div>

                  <div className="ml-auto mt-4 w-full max-w-xs space-y-2">
                    <div className="flex items-center justify-between text-sm text-muted">
                      <span>Subtotal</span>
                      <span className="font-semibold text-text">
                        {formatCurrency(total, payment.currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted">
                      <span>Booking fee</span>
                      <span className="font-semibold text-text">
                        {formatCurrency(0, payment.currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-sm font-bold text-text">
                        {isPaid ? "Total paid" : payment.status === "refunded" ? "Refunded" : "Total due"}
                      </span>
                      <span className="font-display text-2xl font-semibold leading-none text-text">
                        {formatCurrency(total, payment.currency)}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Payment details */}
                <section className="mt-8">
                  <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
                    <CreditCard className="h-5 w-5 text-brand" />
                    Payment details
                  </h2>
                  <dl className="mt-3 rounded-3xl border border-border px-5 py-1">
                    <Row label="Payment method">Stripe Checkout · Card</Row>
                    <Row label="Payment status">
                      <span className="inline-flex items-center gap-1.5">
                        {isPaid && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {payment.status === "paid"
                          ? "Paid in full"
                          : payment.status === "refunded"
                            ? "Refunded to the original payment method"
                            : payment.status === "failed"
                              ? "Payment failed"
                              : "Awaiting payment"}
                      </span>
                    </Row>
                    <Row label="Paid on">
                      {payment.paidAt ? formatTimestamp(payment.paidAt) : "—"}
                    </Row>
                    {payment.refundedAt && (
                      <Row label="Refunded on">{formatTimestamp(payment.refundedAt)}</Row>
                    )}
                    <Row label="Stripe session" mono>
                      {payment.sessionId || "—"}
                    </Row>
                    <Row label="Payment intent" mono>
                      {payment.paymentIntentId || "—"}
                    </Row>
                    <Row label="Reference" mono>
                      {receiptNumber}
                    </Row>
                  </dl>
                </section>

                {/* Footer note */}
                <footer className="mt-8 border-t border-dashed border-border-strong pt-5 text-center">
                  <p className="text-sm font-semibold text-text">
                    Thank you for trusting MediBook with your care.
                  </p>
                  <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-muted">
                    This receipt confirms your payment of{" "}
                    {formatCurrency(total, payment.currency)} for the consultation above. For
                    questions about billing, contact hello@medibook.health quoting reference{" "}
                    {receiptNumber}. MediBook is a demonstration platform and does not provide
                    emergency care.
                  </p>
                </footer>
              </div>
            </article>

            <p className="print-hidden mt-5 text-center text-xs text-muted">
              Tip: use Print / Save as PDF to keep a copy for your records.
            </p>
          </div>
        </div>
      </main>

      <div className="print-hidden">
        <Footer />
      </div>
    </>
  );
}
