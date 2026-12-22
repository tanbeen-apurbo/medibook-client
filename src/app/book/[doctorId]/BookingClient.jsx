"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useToast } from "@/components/providers/ToastProvider";
import {
  Avatar,
  EmptyState,
  ErrorState,
  Skeleton,
  Spinner,
} from "@/components/ui/Primitives";
import { apiFetch, publicFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import {
  formatCurrency,
  formatDate,
  formatRelativeDay,
  formatShortDate,
  formatTime,
  getDayName,
  getUpcomingDates,
  todayString,
} from "@/lib/format";
import { validateBooking } from "@/lib/validation";
import { signOut } from "@/lib/auth-client";

const STEPS = [
  { number: 1, label: "Choose a time" },
  { number: 2, label: "Tell us why" },
  { number: 3, label: "Review & confirm" },
];

const REASON_IDEAS = [
  {
    label: "Routine check-up",
    text: "I would like a routine check-up and general health advice.",
  },
  {
    label: "New symptom",
    text: "I have been experiencing a new symptom for the past few days and would like it checked.",
  },
  {
    label: "Follow-up visit",
    text: "I am coming for a follow-up visit to review my ongoing treatment.",
  },
  {
    label: "Second opinion",
    text: "I would like a second opinion about a diagnosis or treatment plan I received.",
  },
];

// ============================================================
// Small step indicator
// ============================================================
function Stepper({ step }) {
  return (
    <ol className="mt-7 flex items-center gap-2 sm:gap-3" aria-label="Booking progress">
      {STEPS.map((item, index) => {
        const state = step === item.number ? "current" : step > item.number ? "done" : "todo";
        return (
          <li key={item.number} className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-current={state === "current" ? "step" : undefined}
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-all duration-300 ${
                  state === "done"
                    ? "bg-emerald-500 text-white"
                    : state === "current"
                      ? "gradient-primary text-[#1f1707] shadow-glow"
                      : "border border-border-strong bg-surface text-muted"
                }`}
              >
                {state === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : item.number}
              </span>
              <span
                className={`hidden truncate text-sm font-semibold sm:block ${
                  state === "todo" ? "text-muted" : "text-text"
                }`}
              >
                {item.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`h-0.5 flex-1 rounded-full transition-colors duration-300 ${
                  step > item.number ? "bg-emerald-500/70" : "bg-border"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function BookingClient() {
  const router = useRouter();
  const toast = useToast().toast;
  const { doctorId } = useParams();
  const searchParams = useSearchParams();

  const queryDate = searchParams.get("date") || "";
  const queryTime = searchParams.get("time") || "";

  const [step, setStep] = useState(1);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState("");
  const [createdId, setCreatedId] = useState(null);

  const booted = useRef(false);

  // Doctor + signed-in user
  const {
    data: doctorData,
    loading: doctorLoading,
    error: doctorError,
    reload: reloadDoctor,
  } = useApiData(() => publicFetch(`/api/doctors/${doctorId}`), [doctorId]);

  const { data: me, loading: meLoading, error: meError } = useApiData(
    () => apiFetch("/api/users/me"),
    [],
  );

  const doctor = doctorData?.doctor || null;
  const user = me?.user || null;

  // Next available dates offered by this doctor
  const availableDates = useMemo(() => {
    if (!doctor) return [];
    const days = doctor.availableDays || [];
    return getUpcomingDates(14).filter((item) => days.includes(getDayName(item)));
  }, [doctor]);

  // Once the doctor loads, apply ?date= & ?time= from the URL if they are valid.
  useEffect(() => {
    if (!doctor || booted.current) return;
    booted.current = true;

    const days = doctor.availableDays || [];
    const dates = getUpcomingDates(14).filter((item) => days.includes(getDayName(item)));

    const initialDate =
      queryDate && dates.includes(queryDate) && queryDate >= todayString()
        ? queryDate
        : dates[0] || "";

    setDate(initialDate);

    if (
      queryTime &&
      doctor.availableSlots?.includes(queryTime) &&
      getDayName(initialDate) === getDayName(queryDate || initialDate)
    ) {
      setTime(queryTime);
    }
  }, [doctor, queryDate, queryTime]);

  // When the date changes, drop a time that the doctor does not offer.
  useEffect(() => {
    if (!doctor || !date) return;
    setTime((current) =>
      current && doctor.availableSlots?.includes(current) ? current : "",
    );
  }, [date, doctor]);

  // Load taken slots for the chosen date.
  const {
    data: availability,
    loading: availabilityLoading,
    reload: reloadAvailability,
  } = useApiData(async () => {
    if (!date) return null;
    return publicFetch(`/api/doctors/${doctorId}/availability?date=${date}`);
  }, [doctorId, date]);

  const slots = availability?.allSlots || doctor?.availableSlots || [];
  const bookedSlots = availability?.bookedSlots || [];

  const updateReason = (value) => {
    setReason(value);
    if (errors.reason) setErrors((previous) => ({ ...previous, reason: "" }));
    if (submitError) setSubmitError("");
  };

  const goToStepTwo = () => {
    const nextErrors = {};
    if (!date) nextErrors.date = "Please choose a date.";
    if (!time) nextErrors.time = "Please choose a time slot.";
    if (time && bookedSlots.includes(time)) {
      nextErrors.time = "That time was just booked. Please pick another slot.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitError("");
    setStep(2);
  };

  const goToStepThree = () => {
    const nextErrors = validateBooking({ date, time, reason });
    // Booking requires a little more detail than 10 characters.
    if (!nextErrors.reason && reason.trim().length < 10) {
      nextErrors.reason = "Please describe your reason in at least 10 characters.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitError("");
    setStep(3);
  };

  const handleBook = async (payNow) => {
    if (busy) return;
    setSubmitError("");
    setBusy(payNow ? "pay" : "later");

    try {
      let appointmentId = createdId;

      // 1. Create the appointment once. Retrying payment must not re-book.
      if (!appointmentId) {
        const created = await apiFetch("/api/appointments", {
          method: "POST",
          body: JSON.stringify({
            doctorId,
            date,
            time,
            reason: reason.trim(),
          }),
        });
        appointmentId = created.appointment._id;
        setCreatedId(appointmentId);
      }

      // 2a. "Book & pay later"
      if (!payNow) {
        toast("Appointment booked. You can pay for it from My appointments.", "success");
        router.push("/dashboard/patient/appointments");
        return;
      }

      // 2b. "Pay now" — create a Stripe Checkout session and redirect.
      setBusy("pay");
      const checkout = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });

      if (!checkout?.checkoutUrl) {
        throw new Error("Stripe did not return a checkout link. Please try again.");
      }

      setBusy("redirect");
      window.location.assign(checkout.checkoutUrl);
    } catch (error) {
      const message = error?.message || "Something went wrong. Please try again.";

      // Slot conflict: go back to step 1 and refresh availability.
      if (error?.status === 409) {
        setTime("");
        setStep(1);
        setSubmitError(message);
        reloadAvailability({ silent: true });
        return;
      }

      setSubmitError(message);
      setBusy("");
    }
  };

  // ---------- Wrapper: header ----------
  const header = (
    <div className="mx-auto max-w-6xl">
      <Link
        href={doctor ? `/doctors/${doctorId}` : "/doctors"}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-brand-strong"
      >
        <ArrowLeft className="h-4 w-4" />
        {doctor ? `Back to Dr. ${doctor.name.split(" ")[0]}'s profile` : "Back to doctors"}
      </Link>

      <div className="mt-5">
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Book an appointment
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl">
          {doctor ? (
            <>
              Book with <span className="text-gradient italic">Dr. {doctor.name}</span>
            </>
          ) : (
            "Book your visit"
          )}
        </h1>
      </div>
    </div>
  );

  // ---------- Loading ----------
  if ((doctorLoading && !doctor) || (meLoading && !me)) {
    return (
      <>
        <Navbar />
        <main className="container-page py-10">
          <div className="mx-auto max-w-6xl">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="mt-5 h-10 w-80 max-w-full" />
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div className="card space-y-4 p-6">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-20 w-full rounded-2xl" />
                <Skeleton className="h-28 w-full rounded-2xl" />
              </div>
              <div className="card space-y-3 p-6">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ---------- Doctor missing / API error ----------
  if (!doctor) {
    return (
      <>
        <Navbar />
        <main className="container-page py-16">
          <ErrorState
            title="We could not load this doctor"
            message={doctorError || "This doctor is not available for booking right now."}
            onRetry={() => reloadDoctor()}
          />
          <div className="mt-6 text-center">
            <Link href="/doctors" className="btn btn-primary">
              Find another doctor
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ---------- Signed-in user problem / wrong role ----------
  if (!user) {
    return (
      <>
        <Navbar />
        <main className="container-page py-16">
          <ErrorState
            title="We could not verify your account"
            message={meError || "Please sign in again to book an appointment."}
          />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                await signOut().catch(() => {});
                window.location.assign("/login");
              }}
            >
              Sign in again
            </button>
            <Link href="/" className="btn btn-outline">
              Back to home
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (user.role !== "patient") {
    return (
      <>
        <Navbar />
        <main className="container-page py-16">
          <EmptyState
            icon={Stethoscope}
            title="Only patient accounts can book appointments"
            description={`You are signed in as ${user.role === "doctor" ? "a doctor" : "an administrator"}. Switch to a patient account to book a visit, or manage your work from your dashboard.`}
            action={
              <Link href="/dashboard" className="btn btn-primary">
                Go to my dashboard
              </Link>
            }
          />
        </main>
        <Footer />
      </>
    );
  }

  const fee = Number(doctor.consultationFee) || 0;

  return (
    <>
      <Navbar />

      <main className="relative overflow-hidden pb-16 pt-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
          <div className="absolute left-1/2 top-[-220px] h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
        </div>

        <div className="container-page">
          {header}

          <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
            {/* ====================== LEFT: STEPS ====================== */}
            <section className="card relative overflow-hidden p-5 animate-fade-up sm:p-8">
              <Stepper step={step} />

              <div className="mt-8">
                {/* ---------- STEP 1: date + time ---------- */}
                {step === 1 && (
                  <div key="step-1" className="animate-fade-in">
                    <h2 className="font-display text-2xl font-semibold text-text">
                      When would you like to visit?
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      Choose one of Dr. {doctor.name.split(" ")[0]}&apos;s clinic days, then pick a
                      time that is still open.
                    </p>

                    {availableDates.length === 0 ? (
                      <div className="mt-6 rounded-2xl border border-dashed border-border-strong bg-surface-2/40 p-6 text-center">
                        <CalendarDays className="mx-auto h-6 w-6 text-muted" />
                        <p className="mt-2 text-sm font-semibold text-text">
                          No open days in the next two weeks
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Please check back soon or find another specialist.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="mt-6">
                          <p className="label">1. Pick a date</p>
                          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                            {availableDates.map((item) => {
                              const active = item === date;
                              return (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() => {
                                    setDate(item);
                                    setErrors((previous) => ({ ...previous, date: "", time: "" }));
                                    setSubmitError("");
                                  }}
                                  aria-pressed={active}
                                  className={`flex min-w-[82px] shrink-0 cursor-pointer flex-col items-center rounded-2xl border px-3 py-3 text-center transition-all duration-200 ${
                                    active
                                      ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                                      : "border-border bg-surface text-text-soft hover:-translate-y-0.5 hover:border-brand hover:bg-surface-2"
                                  }`}
                                >
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wide ${
                                      active ? "text-[#1f1707]/70" : "text-muted"
                                    }`}
                                  >
                                    {formatRelativeDay(item)}
                                  </span>
                                  <span className="mt-1 font-display text-2xl font-semibold leading-none">
                                    {formatShortDate(item).split(" ")[1]}
                                  </span>
                                  <span
                                    className={`mt-1 text-[10px] font-semibold ${
                                      active ? "text-[#1f1707]/70" : "text-muted"
                                    }`}
                                  >
                                    {formatShortDate(item).split(" ")[0]} · {getDayName(item).slice(0, 3)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {errors.date && <p className="field-error">{errors.date}</p>}
                        </div>

                        <div className="mt-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="label !mb-0">2. Pick a time</p>
                            <span className="text-xs font-semibold text-muted">
                              {date ? formatDate(date) : ""}
                            </span>
                          </div>

                          {availabilityLoading && !availability ? (
                            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                              {Array.from({ length: 8 }).map((_, index) => (
                                <Skeleton key={index} className="h-11 rounded-2xl" />
                              ))}
                            </div>
                          ) : slots.length === 0 ? (
                            <p className="mt-3 rounded-2xl border border-dashed border-border-strong p-4 text-center text-sm text-muted">
                              This doctor has not published any time slots yet.
                            </p>
                          ) : (
                            <>
                              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {slots.map((slot) => {
                                  const isBooked = bookedSlots.includes(slot);
                                  const active = time === slot;
                                  return (
                                    <button
                                      key={slot}
                                      type="button"
                                      disabled={isBooked || !date}
                                      onClick={() => {
                                        setTime(slot);
                                        setErrors((previous) => ({ ...previous, time: "" }));
                                        setSubmitError("");
                                      }}
                                      aria-pressed={active}
                                      title={isBooked ? "Already booked" : formatTime(slot)}
                                      className={`relative inline-flex cursor-pointer items-center justify-center rounded-2xl border px-2 py-3 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed ${
                                        isBooked
                                          ? "border-border bg-surface-2/50 text-muted/60 line-through"
                                          : active
                                            ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                                            : "border-border bg-surface text-text-soft hover:-translate-y-0.5 hover:border-brand hover:text-brand-strong"
                                      }`}
                                    >
                                      {availabilityLoading && (
                                        <Spinner className="absolute right-1.5 top-1.5 h-3 w-3 text-brand" />
                                      )}
                                      {formatTime(slot)}
                                    </button>
                                  );
                                })}
                              </div>
                              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                                <Clock className="h-3.5 w-3.5 text-brand" />
                                Times with a line through them are already booked.
                              </p>
                            </>
                          )}
                          {errors.time && <p className="field-error">{errors.time}</p>}
                        </div>
                      </>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <Link href={`/doctors/${doctorId}`} className="btn btn-ghost">
                        Cancel
                      </Link>
                      <button
                        type="button"
                        onClick={goToStepTwo}
                        disabled={availableDates.length === 0}
                        className="btn btn-primary btn-lg"
                      >
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------- STEP 2: reason ---------- */}
                {step === 2 && (
                  <div key="step-2" className="animate-fade-in">
                    <h2 className="font-display text-2xl font-semibold text-text">
                      What would you like help with?
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      A short note helps Dr. {doctor.name.split(" ")[0]} prepare for your visit.
                      Only the doctor and you can see it.
                    </p>

                    <div className="mt-5">
                      <label htmlFor="booking-reason" className="label">
                        Reason for your visit
                      </label>
                      <textarea
                        id="booking-reason"
                        rows={5}
                        maxLength={500}
                        value={reason}
                        onChange={(event) => updateReason(event.target.value)}
                        placeholder="e.g. I have had a sore throat and mild fever for three days and would like it checked."
                        className={`input resize-y leading-relaxed ${errors.reason ? "input-error" : ""}`}
                      />
                      <div className="mt-1.5 flex items-start justify-between gap-3">
                        {errors.reason ? (
                          <p className="field-error !mt-0">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {errors.reason}
                          </p>
                        ) : (
                          <p className="text-xs text-muted">
                            At least 10 characters. Be as specific as you feel comfortable.
                          </p>
                        )}
                        <span className="shrink-0 text-xs font-semibold text-muted">
                          {reason.length}/500
                        </span>
                      </div>
                    </div>

                    <div className="mt-5">
                      <p className="label">Need a starting point?</p>
                      <div className="flex flex-wrap gap-2">
                        {REASON_IDEAS.map((idea) => (
                          <button
                            key={idea.label}
                            type="button"
                            onClick={() => updateReason(idea.text)}
                            className="cursor-pointer rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-text-soft transition-all hover:-translate-y-0.5 hover:border-brand hover:text-brand-strong"
                          >
                            {idea.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-border bg-surface-2/50 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        Booking as
                      </p>
                      <div className="mt-2.5 flex items-center gap-3">
                        <Avatar name={user.name} image={user.image} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-text">{user.name}</p>
                          <p className="truncate text-xs text-muted">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="btn btn-outline"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to time
                      </button>
                      <button type="button" onClick={goToStepThree} className="btn btn-primary btn-lg">
                        Review appointment
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------- STEP 3: review & confirm ---------- */}
                {step === 3 && (
                  <div key="step-3" className="animate-fade-in">
                    <h2 className="font-display text-2xl font-semibold text-text">
                      Almost there — check the details
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      Make sure everything looks right. You can still go back and change
                      your time or note.
                    </p>

                    <dl className="mt-6 divide-y divide-border overflow-hidden rounded-3xl border border-border">
                      <div className="flex items-start justify-between gap-4 bg-surface-2/40 px-5 py-4">
                        <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Doctor</dt>
                        <dd className="text-right text-sm font-bold text-text">
                          Dr. {doctor.name}
                          <span className="block text-xs font-medium text-muted">
                            {doctor.specialization}
                          </span>
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 px-5 py-4">
                        <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Date</dt>
                        <dd className="text-right text-sm font-semibold text-text">{formatDate(date)}</dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 bg-surface-2/40 px-5 py-4">
                        <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Time</dt>
                        <dd className="text-right text-sm font-semibold text-text">
                          {formatTime(time)}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 px-5 py-4">
                        <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Clinic</dt>
                        <dd className="max-w-[65%] text-right text-sm font-semibold text-text">
                          {doctor.hospital}
                        </dd>
                      </div>
                      <div className="px-5 py-4 bg-surface-2/40">
                        <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                          Your note
                        </dt>
                        <dd className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-soft">
                          {reason.trim()}
                        </dd>
                      </div>
                    </dl>

                    {submitError && (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                          <p>{submitError}</p>
                          {createdId && (
                            <p className="mt-1.5 font-normal">
                              Your appointment is already saved. You can pay for it any time
                              from{" "}
                              <Link
                                href="/dashboard/patient/appointments"
                                className="font-bold underline underline-offset-2"
                              >
                                My appointments
                              </Link>
                              .
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 rounded-2xl border border-brand/25 bg-brand/5 p-4 text-xs leading-relaxed text-text-soft">
                      <p className="flex items-center gap-1.5 font-bold text-brand-strong">
                        <ShieldCheck className="h-4 w-4" />
                        What happens next?
                      </p>
                      <p className="mt-1.5 text-muted">
                        Your appointment is sent to Dr. {doctor.name.split(" ")[0]} for approval.
                        You can pay now with Stripe or pay later from your dashboard. The doctor
                        confirms your visit once payment is complete.
                      </p>
                    </div>

                    <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6">
                      <button
                        type="button"
                        onClick={() => handleBook(true)}
                        disabled={Boolean(busy)}
                        className="btn btn-primary btn-lg w-full"
                      >
                        {busy === "pay" || busy === "redirect" ? (
                          <>
                            <Spinner className="h-4 w-4" />
                            {busy === "redirect" ? "Redirecting to Stripe…" : "Starting secure checkout…"}
                          </>
                        ) : (
                          <>
                            <LockKeyhole className="h-4 w-4" />
                            Pay {formatCurrency(fee)} securely with Stripe
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBook(false)}
                        disabled={Boolean(busy)}
                        className="btn btn-outline w-full"
                      >
                        {busy === "later" ? (
                          <>
                            <Spinner className="h-4 w-4" />
                            Booking your appointment…
                          </>
                        ) : (
                          <>
                            <CalendarDays className="h-4 w-4" />
                            Book now &amp; pay later
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        disabled={Boolean(busy)}
                        className="btn btn-ghost mt-1 w-full"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to my note
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* ====================== RIGHT: SUMMARY ====================== */}
            <aside className="space-y-5 lg:sticky lg:top-24">
              <section className="card relative overflow-hidden p-5 animate-fade-up delay-1 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-brand/15 blur-3xl"
                />
                <div className="relative">
                  <p className="eyebrow">Your booking</p>

                  <div className="mt-4 flex items-center gap-4">
                    <Avatar name={doctor.name} image={doctor.image} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate font-display text-xl font-semibold leading-tight text-text">
                        Dr. {doctor.name}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-brand-strong">
                        {doctor.specialization}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" />
                        <span className="truncate">{doctor.hospital}</span>
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-muted">
                        <CalendarDays className="h-4 w-4 text-brand" />
                        Date
                      </dt>
                      <dd className="text-right font-semibold text-text">
                        {date ? formatDate(date) : "Not chosen yet"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-muted">
                        <Clock className="h-4 w-4 text-brand" />
                        Time
                      </dt>
                      <dd className="text-right font-semibold text-text">
                        {time ? formatTime(time) : "Not chosen yet"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 space-y-2.5 border-t border-dashed border-border-strong pt-5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Consultation fee</span>
                      <span className="font-semibold text-text">{formatCurrency(fee)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Booking fee</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        Free
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="font-bold text-text">Total due</span>
                      <span className="font-display text-3xl font-semibold leading-none text-text">
                        {formatCurrency(fee)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-border bg-surface-2/50 p-3.5 text-xs leading-relaxed text-muted">
                    <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" />
                    <span>
                      Payments are processed by Stripe. MediBook never sees or stores your
                      card details.
                    </span>
                  </div>
                </div>
              </section>

              <section className="card p-5 sm:p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-text">
                  <CheckCircle2 className="h-4 w-4 text-brand-strong" />
                  Cancel with confidence
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Changed your mind? You can cancel a pending or approved appointment from your
                  dashboard and the time slot is released for other patients.
                </p>
              </section>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
