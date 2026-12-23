"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  CreditCard,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import {
  BarChart,
  CardSkeleton,
  DonutChart,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/dashboard/Widgets";
import { Avatar, ErrorState, Skeleton } from "@/components/ui/Primitives";
import { apiFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { formatCurrency, formatDateTime, formatShortDate } from "@/lib/format";

// Colours for the "appointments by status" donut chart.
const STATUS_COLORS = {
  pending: "#f59e0b",
  approved: "#10b981",
  declined: "#f43f5e",
  completed: "#0ea5e9",
  cancelled: "#a8a29e",
};

export default function AdminOverviewPage() {
  const { user } = useDashboard();

  const { data: stats, loading, error, reload } = useApiData(
    () => apiFetch("/api/stats/admin"),
    [],
  );

  const firstName = user?.name?.split(" ")[0] || "Admin";

  const revenueChart = (stats?.months || []).map((month) => ({
    label: month.label,
    value: month.value,
  }));

  const statusChart = (stats?.appointmentStatuses || []).map((item) => ({
    label: item.status,
    value: item.count,
    color: STATUS_COLORS[item.status] || "#a8a29e",
  }));

  const pendingVerifications = stats?.pendingVerifications || 0;

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title={`Welcome back, ${firstName}.`}
        description="A live view of every user, doctor, appointment and payment across MediBook."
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
            <Link href="/dashboard/admin/doctors" className="btn btn-primary">
              <ShieldCheck className="h-4 w-4" />
              Review doctors
            </Link>
          </>
        }
      />

      {/* ---------- Pending verification callout ---------- */}
      {stats && pendingVerifications > 0 && (
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-amber-500/30 bg-amber-500/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-text">
                {pendingVerifications}{" "}
                {pendingVerifications === 1 ? "doctor is" : "doctors are"} waiting for verification
              </p>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                Review their specialty, clinic and availability so patients can start booking
                them.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/doctors?status=pending"
            className="btn btn-primary btn-sm shrink-0"
          >
            Review now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {error && !stats ? (
        <ErrorState
          title="We could not load the platform overview"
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
                  label="Total users"
                  value={stats?.totalUsers ?? 0}
                  hint={`${stats?.totalPatients ?? 0} patients · ${stats?.totalDoctors ?? 0} verified doctors`}
                  icon={Users}
                  tone="sky"
                />
                <StatCard
                  label="Verified doctors"
                  value={stats?.totalDoctors ?? 0}
                  hint={
                    pendingVerifications > 0
                      ? `${pendingVerifications} waiting for verification`
                      : "All doctor profiles reviewed"
                  }
                  icon={Stethoscope}
                  tone="emerald"
                />
                <StatCard
                  label="Appointments"
                  value={stats?.totalAppointments ?? 0}
                  hint={`${stats?.completedAppointments ?? 0} completed visits`}
                  icon={CalendarDays}
                  tone="violet"
                />
                <StatCard
                  label="Pending requests"
                  value={stats?.pendingAppointments ?? 0}
                  hint="Waiting for doctors to confirm"
                  icon={CalendarClock}
                  tone="amber"
                />
                <StatCard
                  label="Revenue collected"
                  value={formatCurrency(stats?.revenue ?? 0)}
                  hint="Total of all paid consultations"
                  icon={Wallet}
                  tone="gold"
                />
                <StatCard
                  label="Refunded"
                  value={formatCurrency(stats?.refunded ?? 0)}
                  hint="Returned to patients"
                  icon={RotateCcw}
                  tone="rose"
                />
              </>
            )}
          </div>

          {/* ---------- Charts ---------- */}
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            {loading && !stats ? (
              <>
                <CardSkeleton lines={6} className="min-h-[320px]" />
                <CardSkeleton lines={6} className="min-h-[320px]" />
              </>
            ) : (
              <>
                <Panel
                  title="Revenue trend"
                  description="Paid consultations over the last six months."
                  action={
                    <span className="badge badge-gold">
                      <CreditCard className="h-3 w-3" />
                      {formatCurrency(stats?.revenue ?? 0)} total
                    </span>
                  }
                >
                  <BarChart
                    data={revenueChart}
                    height={220}
                    formatValue={(value) => formatCurrency(value)}
                    emptyText="No paid consultations yet. Revenue will appear here after the first payment."
                  />
                </Panel>

                <Panel
                  title="Appointments by status"
                  description="Where every booking currently stands."
                >
                  <DonutChart
                    data={statusChart}
                    centerLabel="Appointments"
                    centerValue={stats?.totalAppointments ?? 0}
                    size={168}
                  />
                </Panel>
              </>
            )}
          </div>

          {/* ---------- Recent payments ---------- */}
          <div className="mt-6">
            {loading && !stats ? (
              <CardSkeleton lines={6} />
            ) : (
              <Panel
                title="Recent payments"
                description="The latest successful payments from patients."
                action={
                  <Link href="/dashboard/admin/payments" className="btn btn-outline btn-sm">
                    <ReceiptText className="h-3.5 w-3.5" />
                    All payments
                  </Link>
                }
              >
                {stats?.recentPayments?.length ? (
                  <ul className="divide-y divide-border">
                    {stats.recentPayments.map((payment) => (
                      <li
                        key={String(payment._id)}
                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <Avatar name={payment.patientName} size="md" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-text">
                              {payment.patientName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-muted">
                              Dr. {payment.doctorName} ·{" "}
                              {formatShortDate(payment.appointmentDate)} at{" "}
                              {payment.appointmentTime}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="font-display text-lg font-semibold leading-none text-text">
                              {formatCurrency(payment.amount, payment.currency)}
                            </p>
                            <p className="mt-1 text-[11px] font-medium text-muted">
                              Paid {formatDateTime(payment.paidAt || payment.createdAt)}
                            </p>
                          </div>
                          <Link
                            href={`/payment/receipt/${payment._id}`}
                            className="icon-btn h-9 w-9 shrink-0"
                            aria-label={`View receipt for ${payment.patientName}`}
                            title="View receipt"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border bg-surface-2/40 px-4 py-8 text-center">
                    <CreditCard className="mx-auto h-6 w-6 text-muted" />
                    <p className="mt-2 text-sm font-semibold text-text">No payments yet</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      Successful Stripe payments will be listed here in real time.
                    </p>
                  </div>
                )}
              </Panel>
            )}
          </div>
        </>
      )}
    </div>
  );
}
