"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  Clock,
  ExternalLink,
  ShieldAlert,
  Stethoscope,
  Wallet,
  XCircle,
  Star,
  RefreshCw,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import {
  BarChart,
  CardSkeleton,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/dashboard/Widgets";
import {
  ErrorState,
  Skeleton,
  StarRating,
  StatusBadge,
} from "@/components/ui/Primitives";
import { apiFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { formatCurrency } from "@/lib/format";

// Different messages for each stage of a doctor's account.
function VerificationBanner({ status, profile }) {
  if (status === "verified") {
    return (
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <BadgeCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="font-bold text-text">Your profile is live</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Patients can find you in the doctor directory and book your open time slots.
            </p>
          </div>
        </div>
        {profile?._id && (
          <Link href={`/doctors/${profile._id}`} className="btn btn-outline btn-sm shrink-0">
            View public profile
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    );
  }

  if (status === "no-profile") {
    return (
      <div className="mb-6 rounded-3xl border border-brand/30 bg-brand/5 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl gradient-primary text-[#1f1707] shadow-glow">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-xl font-semibold text-text">
                Set up your doctor profile
              </p>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                Add your specialty, clinic, consultation fee and availability. Once an admin
                verifies your profile, patients can start booking you.
              </p>
            </div>
          </div>
          <Link href="/dashboard/doctor/profile" className="btn btn-primary shrink-0">
            Create my profile
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const config = {
    pending: {
      icon: Clock,
      tone: "border-amber-500/25 bg-amber-500/5 text-amber-600 dark:text-amber-300",
      title: "Your profile is waiting for verification",
      text: "An administrator is reviewing your details and availability. Patients cannot book you until your profile is verified — you can keep improving it in the meantime.",
      cta: { href: "/dashboard/doctor/profile", label: "Review my profile" },
    },
    rejected: {
      icon: XCircle,
      tone: "border-rose-500/25 bg-rose-500/5 text-rose-600 dark:text-rose-300",
      title: "Your profile was not approved",
      text: "Please make sure your specialty, clinic and availability are accurate and complete, then contact support so an admin can review your profile again.",
      cta: { href: "/dashboard/doctor/profile", label: "Update my profile" },
    },
    suspended: {
      icon: ShieldAlert,
      tone: "border-rose-500/25 bg-rose-500/5 text-rose-600 dark:text-rose-300",
      title: "Your profile is currently suspended",
      text: "Patients cannot find or book you right now. This happens when an administrator changes your role or blocks an account. Contact support if you think this is a mistake.",
      cta: { href: "/dashboard/doctor/profile", label: "Review my profile" },
    },
  }[status] || {
    icon: Clock,
    tone: "border-amber-500/25 bg-amber-500/5 text-amber-600 dark:text-amber-300",
    title: "Verification status unavailable",
    text: "We could not read your verification status. Please refresh the page.",
    cta: null,
  };

  const Icon = config.icon;

  return (
    <div className={`mb-6 flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-start sm:justify-between ${config.tone}`}>
      <div className="flex items-start gap-3.5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-current/10">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold text-text">{config.title}</p>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{config.text}</p>
        </div>
      </div>
      {config.cta && (
        <Link href={config.cta.href} className="btn btn-outline btn-sm shrink-0">
          {config.cta.label}
        </Link>
      )}
    </div>
  );
}

export default function DoctorOverviewPage() {
  const { user, doctorProfile } = useDashboard();

  const { data: stats, loading, error, reload } = useApiData(
    () => apiFetch("/api/stats/doctor"),
    [],
  );

  const lastName = user?.name?.split(" ").slice(-1)[0] || "Doctor";
  const verificationStatus =
    doctorProfile?.verificationStatus || stats?.verificationStatus || "no-profile";

  const chartData = (stats?.months || []).map((month) => ({
    label: month.label,
    value: month.value,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Doctor dashboard"
        title={`Welcome, Dr. ${lastName}.`}
        description="Here is how your practice is doing — requests, confirmed visits and earnings at a glance."
        actions={
          <>
            <button
              type="button"
              onClick={() => reload()}
              className="icon-btn"
              aria-label="Refresh dashboard"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading && stats ? "animate-spin" : ""}`} />
            </button>
            <Link href="/dashboard/doctor/appointments" className="btn btn-primary">
              <CalendarCheck className="h-4 w-4" />
              Appointments
            </Link>
          </>
        }
      />

      <VerificationBanner status={verificationStatus} profile={doctorProfile} />

      {error && !stats ? (
        <ErrorState
          title="We could not load your practice overview"
          message={error}
          onRetry={() => reload()}
        />
      ) : (
        <>
          {/* ---------- Stats ---------- */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {loading && !stats ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="card space-y-3 p-5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-3 w-32" />
                </div>
              ))
            ) : (
              <>
                <StatCard
                  label="Total appointments"
                  value={stats?.total ?? 0}
                  hint={`${stats?.completed ?? 0} completed visits`}
                  icon={CalendarDays}
                  tone="sky"
                />
                <StatCard
                  label="Awaiting your approval"
                  value={stats?.pending ?? 0}
                  hint="Pending requests from patients"
                  icon={Clock}
                  tone="amber"
                />
                <StatCard
                  label="Approved visits"
                  value={stats?.approved ?? 0}
                  hint="Confirmed with patients"
                  icon={CalendarCheck}
                  tone="emerald"
                />
                <StatCard
                  label="Earnings"
                  value={formatCurrency(stats?.earnings ?? 0)}
                  hint="From paid consultations"
                  icon={Wallet}
                  tone="gold"
                />
                <StatCard
                  label="Patient rating"
                  value={stats?.rating ? Number(stats.rating).toFixed(1) : "New"}
                  hint={`${stats?.reviewCount ?? 0} ${(stats?.reviewCount ?? 0) === 1 ? "review" : "reviews"} on your profile`}
                  icon={Star}
                  tone="amber"
                />
                <StatCard
                  label="Cancelled visits"
                  value={stats?.cancelled ?? 0}
                  hint="Cancelled by patients or clinic"
                  icon={XCircle}
                  tone="rose"
                />
              </>
            )}
          </div>

          {/* ---------- Chart + profile snapshot ---------- */}
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            {loading && !stats ? (
              <CardSkeleton lines={6} className="min-h-[300px]" />
            ) : (
              <Panel
                title="Appointment requests"
                description="New requests created over the last six months."
              >
                <BarChart
                  data={chartData}
                  formatValue={(value) => `${value} ${value === 1 ? "request" : "requests"}`}
                  emptyText="No appointment requests yet. When patients book you, the trend will appear here."
                />
              </Panel>
            )}

            <Panel
              title="Profile snapshot"
              description="What patients see when they find you."
              action={
                doctorProfile ? (
                  <StatusBadge status={verificationStatus} />
                ) : null
              }
            >
              {doctorProfile ? (
                <>
                  <dl className="space-y-3.5">
                    <SnapshotRow label="Specialization" value={doctorProfile.specialization || "Not set"} />
                    <SnapshotRow
                      label="Experience"
                      value={`${doctorProfile.experienceYears ?? 0} years`}
                    />
                    <SnapshotRow
                      label="Consultation fee"
                      value={formatCurrency(doctorProfile.consultationFee || 0)}
                    />
                    <SnapshotRow label="Hospital / clinic" value={doctorProfile.hospital || "Not set"} />
                    <SnapshotRow
                      label="Clinic days"
                      value={
                        doctorProfile.availableDays?.length
                          ? `${doctorProfile.availableDays.length} days a week`
                          : "Not set"
                      }
                    />
                    <SnapshotRow
                      label="Time slots"
                      value={
                        doctorProfile.availableSlots?.length
                          ? `${doctorProfile.availableSlots.length} slots per day`
                          : "Not set"
                      }
                    />
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-sm text-muted">Rating</dt>
                      <dd className="flex items-center gap-2">
                        <StarRating value={doctorProfile.rating || 0} size={14} />
                        <span className="text-sm font-bold text-text">
                          {doctorProfile.rating ? Number(doctorProfile.rating).toFixed(1) : "New"}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-5 sm:flex-row">
                    <Link href="/dashboard/doctor/profile" className="btn btn-primary btn-sm flex-1">
                      Edit profile
                    </Link>
                    <Link href="/dashboard/doctor/availability" className="btn btn-outline btn-sm flex-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Availability
                    </Link>
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface-2/40 p-5 text-center">
                  <Stethoscope className="mx-auto h-6 w-6 text-muted" />
                  <p className="mt-2 text-sm font-semibold text-text">No profile yet</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Create your doctor profile so patients can find and book you.
                  </p>
                  <Link href="/dashboard/doctor/profile" className="btn btn-primary btn-sm mt-4">
                    Create profile
                  </Link>
                </div>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function SnapshotRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-sm text-muted">{label}</dt>
      <dd className="text-right text-sm font-semibold text-text">{value}</dd>
    </div>
  );
}
