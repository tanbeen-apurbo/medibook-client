"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Clock,
  CreditCard,
  MessageSquareQuote,
  RefreshCw,
  Sparkles,
  Stethoscope,
  Wallet,
} from "lucide-react";
import { useApiData } from "@/lib/hooks";
import { apiFetch } from "@/lib/api";
import {
  formatCurrency,
  formatShortDate,
  formatTime,
} from "@/lib/format";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import {
  BarChart,
  CardSkeleton,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/dashboard/Widgets";
import {
  EmptyState,
  ErrorState,
  Skeleton,
  StatusBadge,
} from "@/components/ui/Primitives";

export default function PatientOverviewPage() {
  const { user } = useDashboard();

  const {
    data: stats,
    loading,
    error,
    reload,
  } = useApiData(() => apiFetch("/api/stats/patient"), []);

  const {
    data: recentData,
    loading: recentLoading,
    error: recentError,
    reload: reloadRecent,
  } = useApiData(() => apiFetch("/api/appointments/my?limit=5&sort=newest"), []);

  const firstName = user?.name?.split(" ")[0] || "there";
  const recent = recentData?.items || [];

  const refreshAll = () => {
    reload();
    reloadRecent();
  };

  const chartData = (stats?.months || []).map((month) => ({
    label: month.label,
    value: month.value,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Patient dashboard"
        title={`Welcome back, ${firstName}.`}
        description="A calm overview of your appointments, payments and the care you have planned next."
        actions={
          <>
            <button
              type="button"
              onClick={refreshAll}
              className="icon-btn"
              aria-label="Refresh dashboard"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link href="/doctors" className="btn btn-primary">
              <Stethoscope className="h-4 w-4" />
              Book a visit
            </Link>
          </>
        }
      />

      {error && !stats ? (
        <ErrorState
          title="We could not load your overview"
          message={error}
          onRetry={() => reload()}
        />
      ) : (
        <>
          {/* ---------- Stats ---------- */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {loading && !stats ? (
              <>
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="card space-y-3 p-5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                ))}
              </>
            ) : (
              <>
                <StatCard
                  label="Upcoming visits"
                  value={stats?.upcoming ?? 0}
                  hint="Approved visits from today onward"
                  icon={CalendarCheck}
                  tone="emerald"
                />
                <StatCard
                  label="Total appointments"
                  value={stats?.total ?? 0}
                  hint={`${stats?.completed ?? 0} completed · ${stats?.cancelled ?? 0} cancelled`}
                  icon={CalendarDays}
                  tone="sky"
                />
                <StatCard
                  label="Awaiting approval"
                  value={stats?.pending ?? 0}
                  hint="The doctor has not responded yet"
                  icon={Clock}
                  tone="amber"
                />
                <StatCard
                  label="Total spent"
                  value={formatCurrency(stats?.totalSpent ?? 0)}
                  hint="Paid consultations, all time"
                  icon={Wallet}
                  tone="gold"
                />
              </>
            )}
          </div>

          {/* ---------- Chart + next steps ---------- */}
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            {loading && !stats ? (
              <CardSkeleton lines={6} className="min-h-[300px]" />
            ) : (
              <Panel
                title="Your spending"
                description="Paid consultations over the last six months."
              >
                <BarChart
                  data={chartData}
                  formatValue={(value) => formatCurrency(value)}
                  emptyText="No payments yet — your spending chart will appear after your first paid visit."
                />
              </Panel>
            )}

            <Panel
              title="Next steps"
              description="Small nudges to stay on top of your care."
            >
              <ul className="space-y-2.5">
                {stats?.pending > 0 && (
                  <NextStep
                    href="/dashboard/patient/appointments"
                    icon={Clock}
                    tone="amber"
                    title={`${stats.pending} ${stats.pending === 1 ? "request is" : "requests are"} awaiting approval`}
                    text="We will notify you as soon as the doctor responds."
                    cta="Review"
                  />
                )}
                {stats?.approved > 0 && (
                  <NextStep
                    href="/dashboard/patient/appointments"
                    icon={CalendarCheck}
                    tone="emerald"
                    title={`${stats.approved} confirmed ${stats.approved === 1 ? "visit" : "visits"} to look forward to`}
                    text="Check the date, time and clinic before you go."
                    cta="Details"
                  />
                )}
                {stats?.completed > 0 && (
                  <NextStep
                    href="/dashboard/patient/reviews"
                    icon={MessageSquareQuote}
                    tone="gold"
                    title="Share how your visits went"
                    text="A quick review helps other patients choose with confidence."
                    cta="Write a review"
                  />
                )}
                <NextStep
                  href="/doctors"
                  icon={Stethoscope}
                  tone="sky"
                  title="Need another specialist?"
                  text="Browse verified doctors by specialty, day and fee."
                  cta="Find a doctor"
                />
              </ul>
            </Panel>
          </div>

          {/* ---------- Recent appointments ---------- */}
          <div className="mt-6">
            <Panel
              title="Recent appointments"
              description="Your latest bookings at a glance."
              action={
                <Link
                  href="/dashboard/patient/appointments"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-strong transition-colors hover:text-brand"
                >
                  View all
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            >
              {recentLoading && recent.length === 0 ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <Skeleton className="h-14 w-14 rounded-2xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3.5 w-1/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : recentError && recent.length === 0 ? (
                <ErrorState
                  title="Could not load recent appointments"
                  message={recentError}
                  onRetry={() => reloadRecent()}
                />
              ) : recent.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No appointments yet"
                  description="Find a verified specialist and book your first visit in just a few clicks."
                  action={
                    <Link href="/doctors" className="btn btn-primary">
                      Find a doctor
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-border">
                  {recent.map((appointment) => {
                    const [, month, day] = String(appointment.date).split("-");
                    return (
                      <li
                        key={String(appointment._id)}
                        className="flex flex-wrap items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="grid w-14 shrink-0 place-items-center rounded-2xl border border-brand/25 bg-brand/10 py-2 text-center">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-strong">
                            {month}
                          </span>
                          <span className="font-display text-xl font-semibold leading-none text-text">
                            {day}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-text">
                            Dr. {appointment.doctorName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {appointment.specialization} · {formatShortDate(appointment.date)} at{" "}
                            {formatTime(appointment.time)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <StatusBadge status={appointment.status} />
                          <span className="w-16 text-right text-sm font-bold text-text">
                            {formatCurrency(appointment.fee)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </div>

          {/* ---------- Quick links ---------- */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <QuickLink
              href="/dashboard/patient/appointments"
              icon={CalendarDays}
              title="Appointments"
              text="Pay, reschedule notes, cancel or review visits."
            />
            <QuickLink
              href="/dashboard/patient/payments"
              icon={CreditCard}
              title="Payments & receipts"
              text="See every payment and download your receipts."
            />
            <QuickLink
              href="/dashboard/patient/reviews"
              icon={Sparkles}
              title="My reviews"
              text="Rate completed visits and manage your feedback."
            />
          </div>
        </>
      )}
    </div>
  );
}

// ---------- Small local components ----------

const STEP_TONES = {
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  gold: "bg-brand/15 text-brand-strong",
  sky: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
};

function NextStep({ href, icon: Icon, tone = "gold", title, text, cta }) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-start gap-3.5 rounded-2xl border border-transparent p-3 transition-all duration-200 hover:border-border hover:bg-surface-2/60"
      >
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${STEP_TONES[tone] || STEP_TONES.gold}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug text-text">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">{text}</p>
        </div>
        <span className="mt-1 hidden shrink-0 items-center gap-1 text-xs font-bold text-brand-strong opacity-0 transition-all duration-200 group-hover:opacity-100 sm:inline-flex">
          {cta}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </li>
  );
}

function QuickLink({ href, icon: Icon, title, text }) {
  return (
    <Link
      href={href}
      className="card card-hover group flex items-start gap-4 p-5"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl gradient-primary text-[#1f1707] shadow-glow">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-bold text-text">
          {title}
          <ArrowRight className="h-3.5 w-3.5 text-brand-strong transition-transform duration-200 group-hover:translate-x-0.5" />
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
      </div>
    </Link>
  );
}
