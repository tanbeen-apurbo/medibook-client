"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  Undo2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Spinner } from "@/components/ui/Primitives";
import { apiFetch } from "@/lib/api";

export function CancelClient() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment_id") || "";

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Ask the server for a fresh Stripe Checkout link for the same appointment.
  const retryPayment = async () => {
    if (!appointmentId || busy) return;
    setBusy(true);
    setError("");

    try {
      const data = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });

      if (!data?.checkoutUrl) {
        throw new Error("Stripe did not return a checkout link. Please try again.");
      }

      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setError(err?.message || "We could not start the payment. Please try again.");
      setBusy(false);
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
          <div className="card mx-auto max-w-xl relative overflow-hidden p-7 text-center animate-fade-up sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/15 blur-3xl"
            />

            <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-[1.75rem] border border-brand/25 bg-brand/10 text-brand-strong">
              <Undo2 className="h-9 w-9" />
            </div>

            <h1 className="relative mt-6 font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl">
              Payment <span className="text-gradient italic">cancelled</span> — no charge made.
            </h1>

            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
              No money was taken from your card. Your appointment request is still saved
              with payment pending, so you can complete it whenever you are ready.
            </p>

            <div className="relative mt-6 flex items-start gap-3 rounded-2xl border border-border bg-surface-2/50 p-4 text-left text-sm leading-relaxed text-text-soft">
              <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <p>
                <span className="font-bold text-text">Your slot is still held.</span> The doctor
                only approves the visit once payment is complete. You can pay securely from your
                appointments page at any time.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="relative mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-left text-sm font-medium text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="relative mt-7 flex flex-col gap-3 sm:flex-row">
              {appointmentId && (
                <button
                  type="button"
                  onClick={retryPayment}
                  disabled={busy}
                  className="btn btn-primary btn-lg flex-1"
                >
                  {busy ? (
                    <>
                      <Spinner className="h-4 w-4" />
                      Opening Stripe…
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Try payment again
                    </>
                  )}
                </button>
              )}
              <Link
                href="/dashboard/patient/appointments"
                className={`btn btn-lg flex-1 ${appointmentId ? "btn-outline" : "btn-primary"}`}
              >
                Pay later from my appointments
              </Link>
            </div>

            <p className="relative mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-strong" />
              Secure payments by Stripe. MediBook never stores card details.
            </p>

            <Link
              href="/doctors"
              className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-strong transition-colors hover:text-brand"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse other doctors instead
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
