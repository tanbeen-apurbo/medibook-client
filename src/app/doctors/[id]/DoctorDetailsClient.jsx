"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  MessageSquareQuote,
  ShieldCheck,
  Stethoscope,
  Wallet,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Avatar,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Spinner,
  StarRating,
} from "@/components/ui/Primitives";
import { publicFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatRelativeDay,
  formatShortDate,
  formatTime,
  getDayName,
  getUpcomingDates,
} from "@/lib/format";

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function DoctorDetailsClient() {
  const { id } = useParams();
  const router = useRouter();

  const { data, loading, error, reload } = useApiData(
    () => publicFetch(`/api/doctors/${id}`),
    [id],
  );
  const doctor = data?.doctor || null;

  const [selectedDate, setSelectedDate] = useState("");
  const [reviewsPage, setReviewsPage] = useState(1);

  useEffect(() => {
    if (doctor?.name) document.title = `Dr. ${doctor.name} · MediBook`;
  }, [doctor?.name]);

  // The next 14 days that the doctor actually works.
  const availableDates = useMemo(() => {
    if (!doctor) return [];
    const days = doctor.availableDays || [];
    return getUpcomingDates(14).filter((date) => days.includes(getDayName(date)));
  }, [doctor]);

  // Pick the first available date once the doctor loads.
  useEffect(() => {
    if (availableDates.length > 0) {
      setSelectedDate((current) =>
        current && availableDates.includes(current) ? current : availableDates[0],
      );
    }
  }, [availableDates]);

  const {
    data: availability,
    loading: availabilityLoading,
  } = useApiData(async () => {
    if (!selectedDate) return null;
    return publicFetch(`/api/doctors/${id}/availability?date=${selectedDate}`);
  }, [id, selectedDate]);

  const { data: reviewsData, loading: reviewsLoading } = useApiData(
    () => publicFetch(`/api/doctors/${id}/reviews?page=${reviewsPage}&limit=5`),
    [id, reviewsPage],
  );

  const goToBooking = (time) => {
    router.push(`/book/${id}?date=${selectedDate}&time=${encodeURIComponent(time)}`);
  };

  // ---------- Loading / error / not-found states ----------
  if (loading && !doctor) {
    return (
      <>
        <Navbar />
        <main className="container-page py-10">
          <div className="grid gap-7 lg:grid-cols-[1.6fr_1fr]">
            <div className="card p-6 sm:p-8">
              <div className="flex items-end gap-5">
                <Skeleton className="h-28 w-28 rounded-[2rem]" />
                <div className="flex-1 space-y-3 pb-2">
                  <Skeleton className="h-8 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
              <div className="mt-8 space-y-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-11/12" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            </div>
            <div className="card space-y-4 p-6">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-11 w-full rounded-full" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error && !doctor) {
    return (
      <>
        <Navbar />
        <main className="container-page py-16">
          <ErrorState
            title={error.includes("not found") ? "Doctor not found" : "We could not load this doctor"}
            message={
              error.includes("not found")
                ? "This profile may have been removed or is not available for booking."
                : error
            }
            onRetry={() => reload()}
          />
          <div className="mt-6 text-center">
            <Link href="/doctors" className="btn btn-outline">
              <ArrowLeft className="h-4 w-4" />
              Back to all doctors
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!doctor) return null;

  const dayNames = [...(doctor.availableDays || [])].sort(
    (a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b),
  );
  const slots = availability?.allSlots || doctor.availableSlots || [];
  const bookedSlots = availability?.bookedSlots || [];
  const reviews = reviewsData?.items || [];
  const reviewsTotal = reviewsData?.total || 0;
  const reviewsTotalPages = reviewsData?.totalPages || 1;

  return (
    <>
      <Navbar />

      <main className="relative overflow-hidden pb-12 pt-7">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
          <div className="absolute left-1/2 top-[-220px] h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
        </div>

        <div className="container-page">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Link href="/" className="transition-colors hover:text-brand-strong">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/doctors" className="transition-colors hover:text-brand-strong">
              Find a doctor
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-semibold text-text">Dr. {doctor.name}</span>
          </nav>

          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            {/* ============================ LEFT COLUMN ============================ */}
            <div className="min-w-0 space-y-7">
              {/* Profile card */}
              <section className="card relative overflow-hidden animate-fade-up">
                <div className="relative h-32 overflow-hidden gradient-soft sm:h-36 dark:bg-none dark:bg-surface-2">
                  <div className="absolute inset-0 bg-grid opacity-70" />
                  <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold/40 blur-3xl dark:bg-brand/10" />
                  <div className="absolute -bottom-16 left-10 h-40 w-40 rounded-full bg-white/50 blur-3xl dark:bg-gold/5" />
                  <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-surface/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-strong backdrop-blur">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified specialist
                  </span>
                </div>

                <div className="relative px-5 pb-7 sm:px-8">
                  <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                    <Avatar
                      name={doctor.name}
                      image={doctor.image}
                      size="xl"
                      className="!h-24 !w-24 !rounded-[1.9rem] ring-4 ring-surface sm:!h-28 sm:!w-28"
                    />
                    <div className="flex flex-wrap items-center gap-2 sm:pb-1">
                      <span className="badge badge-gold">
                        <Stethoscope className="h-3.5 w-3.5" />
                        {doctor.specialization}
                      </span>
                      {doctor.reviewCount > 0 && (
                        <span className="badge badge-approved">
                          <Check className="h-3 w-3" />
                          Top care
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5">
                    <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl">
                      Dr. {doctor.name}
                    </h1>
                    <p className="mt-1.5 text-base font-semibold text-brand-strong">
                      {doctor.specialization}
                      {doctor.qualifications ? ` · ${doctor.qualifications}` : ""}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
                      <span className="flex items-center gap-2">
                        <StarRating value={doctor.rating} size={16} />
                        <span className="font-bold text-text">
                          {doctor.rating ? Number(doctor.rating).toFixed(1) : "New"}
                        </span>
                        <span>
                          ({doctor.reviewCount || 0}{" "}
                          {(doctor.reviewCount || 0) === 1 ? "review" : "reviews"})
                        </span>
                      </span>
                      <span className="hidden h-4 w-px bg-border sm:block" />
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-brand" />
                        {doctor.hospital}
                      </span>
                    </div>
                  </div>

                  {/* Quick facts */}
                  <dl className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border bg-surface-2/50 p-4">
                      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        <BriefcaseMedical className="h-3.5 w-3.5 text-brand" />
                        Experience
                      </dt>
                      <dd className="mt-1.5 font-display text-2xl font-semibold text-text">
                        {doctor.experienceYears}{" "}
                        <span className="font-sans text-sm font-medium text-muted">years</span>
                      </dd>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface-2/50 p-4">
                      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        <Wallet className="h-3.5 w-3.5 text-brand" />
                        Consultation fee
                      </dt>
                      <dd className="mt-1.5 font-display text-2xl font-semibold text-text">
                        {formatCurrency(doctor.consultationFee)}
                        <span className="font-sans text-sm font-medium text-muted"> / visit</span>
                      </dd>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface-2/50 p-4">
                      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                        <CalendarDays className="h-3.5 w-3.5 text-brand" />
                        Clinic days
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {dayNames.map((day) => (
                          <span
                            key={day}
                            className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-text-soft"
                          >
                            {day.slice(0, 3)}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  {/* About */}
                  <div className="mt-7 border-t border-border pt-6">
                    <h2 className="font-display text-2xl font-semibold text-text">About Dr. {doctor.name.split(" ")[0]}</h2>
                    <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-text-soft">
                      {doctor.bio ||
                        "This specialist has not added a detailed introduction yet. You can still book a visit and see their experience and availability above."}
                    </p>
                  </div>

                  {doctor.qualifications && (
                    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4">
                      <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-strong">
                          Qualifications
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-text-soft">
                          {doctor.qualifications}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Reviews */}
              <section id="reviews" className="card p-5 animate-fade-up delay-1 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-text">
                      <MessageSquareQuote className="h-5 w-5 text-brand" />
                      Patient reviews
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      Real feedback from patients after completed visits.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 px-4 py-2.5">
                    <span className="font-display text-3xl font-semibold leading-none text-text">
                      {doctor.rating ? Number(doctor.rating).toFixed(1) : "—"}
                    </span>
                    <div>
                      <StarRating value={doctor.rating} size={14} />
                      <p className="mt-0.5 text-[11px] font-semibold text-muted">
                        {doctor.reviewCount || 0} {(doctor.reviewCount || 0) === 1 ? "review" : "reviews"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  {reviewsLoading && reviews.length === 0 ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="rounded-2xl border border-border p-5">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-xl" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-3 w-32" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                          </div>
                          <Skeleton className="mt-4 h-3 w-full" />
                          <Skeleton className="mt-2 h-3 w-3/4" />
                        </div>
                      ))}
                    </div>
                  ) : reviews.length === 0 ? (
                    <EmptyState
                      icon={MessageSquareQuote}
                      title="No reviews yet"
                      description={`Be the first to share your experience after visiting Dr. ${doctor.name.split(" ")[0]}.`}
                    />
                  ) : (
                    <ul className="space-y-4">
                      {reviews.map((review) => (
                        <li
                          key={String(review._id)}
                          className="rounded-2xl border border-border bg-surface-2/30 p-5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <Avatar
                                name={review.patientName}
                                image={review.patientImage}
                                size="sm"
                                className="!rounded-full"
                              />
                              <div>
                                <p className="text-sm font-bold text-text">{review.patientName}</p>
                                <p className="text-xs text-muted">
                                  {formatDateTime(review.createdAt)}
                                </p>
                              </div>
                            </div>
                            <StarRating value={review.rating} size={14} />
                          </div>
                          <p className="mt-3.5 text-sm leading-relaxed text-text-soft">
                            {review.comment}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}

                  {reviewsTotal > 5 && (
                    <>
                      <p className="mt-5 text-center text-xs text-muted">
                        Showing {(reviewsPage - 1) * 5 + 1}–
                        {Math.min(reviewsPage * 5, reviewsTotal)} of {reviewsTotal} reviews
                      </p>
                      <Pagination
                        page={reviewsPage}
                        totalPages={reviewsTotalPages}
                        onChange={(next) => setReviewsPage(next)}
                      />
                    </>
                  )}
                </div>
              </section>
            </div>

            {/* ============================ RIGHT COLUMN ============================ */}
            <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
              {/* Booking card */}
              <section className="card relative overflow-hidden p-5 animate-fade-up delay-1 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-brand/15 blur-3xl"
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">Book a visit</p>
                      <h2 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-text">
                        Choose a time
                      </h2>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Fee
                      </p>
                      <p className="font-display text-3xl font-semibold leading-none text-text">
                        {formatCurrency(doctor.consultationFee)}
                      </p>
                    </div>
                  </div>

                  {availableDates.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-dashed border-border-strong bg-surface-2/50 p-5 text-center">
                      <CalendarDays className="mx-auto h-6 w-6 text-muted" />
                      <p className="mt-2 text-sm font-semibold text-text">
                        No open days in the next two weeks
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        Please check back soon or browse other specialists.
                      </p>
                      <Link href="/doctors" className="btn btn-outline btn-sm mt-4">
                        Browse doctors
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="mt-5">
                        <p className="label">Date</p>
                        <div className="flex snap-x gap-2 overflow-x-auto pb-2 no-scrollbar">
                          {availableDates.map((date) => {
                            const active = date === selectedDate;
                            return (
                              <button
                                key={date}
                                type="button"
                                onClick={() => setSelectedDate(date)}
                                aria-pressed={active}
                                className={`flex min-w-[74px] shrink-0 snap-start cursor-pointer flex-col items-center rounded-2xl border px-3 py-2.5 text-center transition-all duration-200 ${
                                  active
                                    ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                                    : "border-border bg-surface text-text-soft hover:border-brand hover:bg-surface-2"
                                }`}
                              >
                                <span className={`text-[10px] font-bold uppercase tracking-wide ${active ? "text-[#1f1707]/70" : "text-muted"}`}>
                                  {formatRelativeDay(date)}
                                </span>
                                <span className="mt-0.5 font-display text-xl font-semibold leading-none">
                                  {formatShortDate(date).split(" ")[1]}
                                </span>
                                <span className={`mt-0.5 text-[10px] font-semibold ${active ? "text-[#1f1707]/70" : "text-muted"}`}>
                                  {formatShortDate(date).split(" ")[0]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center justify-between">
                          <p className="label !mb-0">Available times</p>
                          <span className="text-[11px] font-semibold text-muted">
                            {formatDate(selectedDate)}
                          </span>
                        </div>

                        {availabilityLoading && !availability ? (
                          <div className="mt-2.5 grid grid-cols-3 gap-2">
                            {Array.from({ length: 6 }).map((_, index) => (
                              <Skeleton key={index} className="h-10 rounded-2xl" />
                            ))}
                          </div>
                        ) : !availability?.availableDay ? (
                          <p className="mt-2.5 rounded-2xl border border-dashed border-border-strong p-4 text-center text-sm text-muted">
                            The doctor is not in clinic on this day.
                          </p>
                        ) : slots.length === 0 ? (
                          <p className="mt-2.5 rounded-2xl border border-dashed border-border-strong p-4 text-center text-sm text-muted">
                            No time slots published yet.
                          </p>
                        ) : (
                          <>
                            <div className="mt-2.5 grid grid-cols-3 gap-2">
                              {slots.map((slot) => {
                                const isBooked = bookedSlots.includes(slot);
                                return (
                                  <button
                                    key={slot}
                                    type="button"
                                    disabled={isBooked}
                                    onClick={() => goToBooking(slot)}
                                    title={isBooked ? "Already booked" : `Book at ${formatTime(slot)}`}
                                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-2 py-2.5 text-xs font-bold transition-all duration-200 ${
                                      isBooked
                                        ? "cursor-not-allowed border-border bg-surface-2/50 text-muted/60 line-through"
                                        : "border-border bg-surface text-text-soft hover:-translate-y-0.5 hover:border-brand hover:text-brand-strong hover:shadow-card"
                                    } group relative`}
                                  >
                                    {availabilityLoading && (
                                      <Spinner className="absolute right-1.5 top-1.5 h-2.5 w-2.5 text-brand" />
                                    )}
                                    {formatTime(slot)}
                                  </button>
                                );
                              })}
                            </div>
                            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                              <Clock className="h-3.5 w-3.5 text-brand" />
                              <span className="line-through decoration-muted/60">Struck-through</span>{" "}
                              times are already booked.
                            </p>
                          </>
                        )}
                      </div>

                      <div className="mt-5 rounded-2xl border border-border bg-surface-2/50 p-3.5 text-xs leading-relaxed text-muted">
                        Pick a time and you will review everything before
                        confirming. Payment is handled securely by Stripe.
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* Trust card */}
              <section className="card p-5 sm:p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-text">
                  <ShieldCheck className="h-4 w-4 text-brand-strong" />
                  Booking with confidence
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-text-soft">
                  {[
                    "Every specialist is reviewed before going live.",
                    "Your slot is reserved the moment you book.",
                    "Pay securely with Stripe and get a receipt.",
                    "Track approval, visits and reviews in one place.",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-strong">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span className="leading-relaxed">{line}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>

          {/* Back link */}
          <div className="mt-10">
            <Link href="/doctors" className="btn btn-outline">
              <ArrowLeft className="h-4 w-4" />
              Explore more doctors
              <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:opacity-100" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
