"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Printer,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState, ErrorState, Spinner } from "@/components/ui/Primitives";
import { apiFetch, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatTime,
} from "@/lib/format";

const MAX_POLLS = 6;
const POLL_DELAY_MS = 2000;

export function SuccessClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [phase, setPhase] = useState(sessionId ? "verifying" : "missing");
  const [payment, setPayment] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(false);
  const activeRef = useRef(true);

  // Ask our server to verify this Checkout Session directly with Stripe.
  // Opening this URL alone never marks anything as paid.
  const checkOnce = useCallback(async () => {
    const data = await apiFetch(
      `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
    );

    setPayment(data.payment || null);
    setAppointment(data.appointment || null);

    if (data.payment?.status === "paid") {
      setPhase("paid");
      return "paid";
    }

    if (["failed", "refunded"].includes(data.payment?.status)) {
      setPhase("failed");
      setMessage(
        data.payment.status === "refunded"
          ? "This payment has been refunded to your card."
          : "Stripe did not complete this payment.",
      );
      return "failed";
    }

    setPhase("pending");
    return "pending";
  }, [sessionId]);

  useEffect(() => {
    activeRef.current = true;

    if (!sessionId) {
      setPhase("missing");
      return undefined;
    }

    (async () => {
      try {
        for (let attempt = 0; attempt < MAX_POLLS; attempt += 1) {
          const result = await checkOnce();
          if (!activeRef.current) return;

          if (result !== "pending") return;

          // Stripe's confirmation can take a few seconds — wait and ask again.
          await new Promise((resolve) => setTimeout(resolve, POLL_DELAY_MS));
          if (!activeRef.current) return;
        }

        setMessage(
          "Stripe has not confirmed your payment yet. This can take a minute after paying.",
        );
      } catch (error) {
        if (!activeRef.current) return;

        if (error instanceof ApiError && error.status === 401) {
          const next = encodeURIComponent(`/payment/success?session_id=${sessionId}`);
          router.replace(`/login?next=${next}`);
          return;
        }

        setPhase("error");
        setMessage(error?.message || "We could not verify your payment right now.");
      }
    })();

    return () => {
      activeRef.current = false;
    };
  }, [sessionId, checkOnce, router]);

  const retry = async () => {
    setChecking(true);
    setMessage("");
    try {
      const result = await checkOnce();
      if (result === "pending") {
        setMessage(
          "Stripe still has not confirmed the payment. Please wait a moment and check again.",
        );
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const next = encodeURIComponent(`/payment/success?session_id=${sessionId}`);
        router.replace(`/login?next=${next}`);
        return;
      }
      setPhase("error");
      setMessage(error?.message || "We could not verify your payment right now.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="relative overflow-hidden pb-16 pt-12 sm:pt-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
          <div className="absolute left-1/2 top-[-200px] h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
        </div>

        <div className="container-page">
          <div className="mx-auto w-full max-w-2xl">
            {/* ============ VERIFYING / PENDING ============ */}
            {(phase === "verifying" || phase === "pending") && (
              <div className="card relative overflow-hidden p-8 text-center animate-fade-up sm:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/15 blur-3xl"
                />
                <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-[1.75rem] border border-brand/25 bg-brand/10 text-brand-strong">
                  {phase === "verifying" ? (
                    <Spinner className="h-9 w-9" />
                  ) : (
                    <Clock className="h-9 w-9" />
                  )}
                </div>

                <h1 className="mt-6 font-display text-3xl font-semibold leading-tight text-text sm:text-4xl">
                  {phase === "verifying" ? (
                    <>
                      Confirming your <span className="text-gradient italic">payment…</span>
                    </>
                  ) : (
                    <>
                      Payment is still <span className="text-gradient italic">processing</span>
                    </>
                  )}
                </h1>

                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                  {phase === "verifying"
                    ? "We are checking with Stripe that your payment went through. Please keep this page open — it only takes a moment."
                    : message ||
                      "Stripe has not confirmed the payment yet. It usually takes less than a minute."}
                </p>

                <div className="mx-auto mt-7 flex max-w-sm items-center justify-center gap-2 rounded-full border border-border bg-surface-2/60 px-4 py-2 text-xs font-semibold text-text-soft">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-strong" />
                  Verified securely with Stripe
                </div>

                {phase === "pending" && (
                  <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={retry}
                      disabled={checking}
                      className="btn btn-primary"
                    >
                      {checking ? (
                        <Spinner className="h-4 w-4" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      {checking ? "Checking…" : "Check again"}
                    </button>
                    <Link href="/dashboard/patient/appointments" className="btn btn-outline">
                      Go to my appointments
                    </Link>
                  </div>
                )}

                <p className="mt-6 text-xs leading-relaxed text-muted">
                  If you completed the payment, it will be marked as paid as soon as Stripe
                  confirms it — even if you close this page.
                </p>
              </div>
            )}

            {/* ============ PAID ============ */}
            {phase === "paid" && payment && (
              <div className="animate-fade-up">
                <div className="card relative overflow-hidden">
                  {/* Golden celebration header */}
                  <div className="relative overflow-hidden gradient-soft px-6 pb-16 pt-10 text-center dark:bg-none dark:bg-surface-2 sm:px-10">
                    <div className="absolute inset-0 bg-dots opacity-70" />
                    <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/50 blur-3xl dark:bg-gold/10" />
                    <div className="absolute -bottom-16 -right-8 h-44 w-44 rounded-full bg-gold/40 blur-3xl dark:bg-brand/10" />

                    <div className="relative mx-auto grid h-24 w-24 place-items-center">
                      <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20 [animation-duration:2.4s]" />
                      <span className="relative grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_18px_40px_-14px_rgba(16,185,129,.8)]">
                        <Check className="h-10 w-10" strokeWidth={3} />
                      </span>
                    </div>

                    <p className="relative mt-6 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-surface/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-strong backdrop-blur">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Payment confirmed
                    </p>
                    <h1 className="relative mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-text sm:text-4xl">
                      You&apos;re all set — your visit is{" "}
                      <span className="text-gradient italic">reserved.</span>
                    </h1>
                    <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-text-soft sm:text-base">
                      Thank you, {payment.patientName?.split(" ")[0] || "friend"}. We sent your
                      request to Dr. {payment.doctorName} for approval.
                    </p>
                  </div>

                  {/* Summary pulled up over the header */}
                  <div className="relative -mt-8 px-5 pb-7 sm:px-10 sm:pb-9">
                    <div className="rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                            Appointment
                          </p>
                          <p className="mt-1 font-display text-2xl font-semibold leading-tight text-text">
                            Dr. {payment.doctorName}
                          </p>
                        </div>
                        <span className="badge badge-paid">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Paid
                        </span>
                      </div>

                      <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
                        <div className="flex items-start gap-2.5">
                          <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          <div>
                            <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                              Date &amp; time
                            </dt>
                            <dd className="mt-0.5 text-sm font-semibold text-text">
                              {formatDate(payment.appointmentDate || appointment?.date)}
                            </dd>
                            <dd className="text-xs text-muted">
                              {formatTime(payment.appointmentTime || appointment?.time)}
                            </dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          <div>
                            <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                              Amount paid
                            </dt>
                            <dd className="mt-0.5 text-sm font-semibold text-text">
                              {formatCurrency(payment.amount, payment.currency)}
                            </dd>
                            <dd className="text-xs text-muted">via Stripe</dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <ReceiptText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                              Receipt
                            </dt>
                            <dd className="mt-0.5 truncate text-sm font-semibold text-text">
                              #{String(payment._id).slice(-8).toUpperCase()}
                            </dd>
                            <dd className="text-xs text-muted">
                              {appointment?.hospital || "MediBook clinic"}
                            </dd>
                          </div>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 flex items-start gap-3 rounded-2xl border border-sky-500/20 bg-sky-500/5 p-4 text-sm leading-relaxed text-text-soft">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-300" />
                      <p>
                        <span className="font-bold text-text">What happens next:</span>{" "}
                        {appointment?.status === "approved"
                          ? "Your appointment is confirmed. Please arrive a few minutes early."
                          : "Dr. " +
                            payment.doctorName +
                            " will review and approve your appointment. You will get a notification in your dashboard as soon as it is confirmed."}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <Link
                        href="/dashboard/patient/appointments"
                        className="btn btn-primary btn-lg flex-1"
                      >
                        View my appointments
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/payment/receipt/${payment._id}`}
                        className="btn btn-outline btn-lg flex-1"
                      >
                        <Printer className="h-4 w-4" />
                        View receipt
                      </Link>
                    </div>

                    <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">
                      Keep this receipt for your records. You can always find it again under
                      Payments in your dashboard.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ============ FAILED / REFUNDED ============ */}
            {phase === "failed" && (
              <div className="card p-8 text-center animate-fade-up sm:p-10">
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-[1.75rem] bg-rose-500/15 text-rose-600 dark:text-rose-300">
                  <XCircle className="h-9 w-9" />
                </div>
                <h1 className="mt-6 font-display text-3xl font-semibold text-text">
                  This payment was not completed
                </h1>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                  {message || "No charge was made for this payment."} Your appointment is still
                  saved — you can try paying again from your appointments page.
                </p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href="/dashboard/patient/appointments" className="btn btn-primary">
                    Go to my appointments
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/doctors" className="btn btn-outline">
                    Find a doctor
                  </Link>
                </div>
              </div>
            )}

            {/* ============ ERROR ============ */}
            {phase === "error" && (
              <div className="animate-fade-up">
                <ErrorState
                  title="We could not verify your payment"
                  message={message || "Please try again in a moment."}
                  onRetry={retry}
                />
                <p className="mt-5 text-center text-sm text-muted">
                  You can also check your{" "}
                  <Link
                    href="/dashboard/patient/payments"
                    className="font-bold text-brand-strong underline underline-offset-4"
                  >
                    payment history
                  </Link>{" "}
                  at any time.
                </p>
              </div>
            )}

            {/* ============ MISSING SESSION ID ============ */}
            {phase === "missing" && (
              <EmptyState
                icon={ReceiptText}
                title="No payment reference found"
                description="This page needs a Stripe checkout reference. If you just paid, open the link from Stripe again or check your payments page."
                action={
                  <Link href="/dashboard/patient/payments" className="btn btn-primary">
                    View my payments
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
