import {
  BadgeCheck,
  CalendarCheck,
  FileText,
  Lock,
  MessageSquareHeart,
  Moon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Avatar, StatusBadge } from "@/components/ui/Primitives";

// A bento-style grid explaining the real features of the app.
export function WhyMediBook() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow justify-center">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Why MediBook
        </span>
        <h2 className="section-title mt-3">
          Thoughtful details, <span className="text-gradient italic">everywhere</span>
        </h2>
        <p className="section-lead mx-auto">
          Built like a product you would actually use — secure by default and
          pleasant on every screen.
        </p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {/* Big card: dashboard preview */}
        <div className="card relative overflow-hidden p-7 lg:row-span-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gold/20 blur-3xl"
          />
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-5 font-display text-2xl font-semibold text-text">
            One calm dashboard for every visit
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Upcoming appointments, payment status, receipts and reviews live in
            one place — for patients, doctors and admins alike.
          </p>

          {/* mini product preview */}
          <div className="mt-7 rounded-2xl border border-border bg-surface-2/60 p-4">
            <div className="flex items-center gap-3">
              <Avatar name="Sarah Mitchell" size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-text">
                  Dr. Sarah Mitchell
                </p>
                <p className="text-[11px] text-muted">Cardiologist · Cardiology consult</p>
              </div>
              <StatusBadge status="approved" />
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3 py-2.5 text-xs">
              <span className="font-semibold text-text">Thu, May 14 · 9:30 AM</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Paid</span>
            </div>
          </div>

          <div className="mt-3 space-y-2.5">
            {[
              { label: "Dermatology follow-up", meta: "Paid · Receipt ready" },
              { label: "Annual health check", meta: "Completed · Reviewed" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-brand" />
                  <span className="text-xs font-semibold text-text">{item.label}</span>
                </div>
                <span className="text-[11px] text-muted">{item.meta}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payments */}
        <div className="card card-hover p-7">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-5 font-display text-xl font-semibold text-text">
            Payments verified on the server
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Stripe Checkout handles the card. Our server verifies every payment
            and the webhook signature before an appointment becomes Paid.
          </p>
          <div className="mt-5 flex items-center gap-2 text-[11px] font-bold text-muted">
            <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Card details never touch MediBook
          </div>
        </div>

        {/* Verified doctors */}
        <div className="card card-hover p-7">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
            <BadgeCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-5 font-display text-xl font-semibold text-text">
            Verified specialists only
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Every doctor profile is reviewed by an admin before it appears in
            search. Unverified profiles can never be booked.
          </p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {["Cardiology", "Dermatology", "Pediatrics", "Neurology"].map((item) => (
              <span
                key={item}
                className="rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-text-soft"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Wide card: real life details */}
        <div className="card card-hover p-7 lg:col-span-2">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="sm:max-w-xs">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
                <Sparkles className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-text">
                Designed for real life
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Small features that make a big difference before and after your
                visit.
              </p>
            </div>

            <div className="grid flex-1 gap-3 sm:grid-cols-2">
              {[
                {
                  icon: MessageSquareHeart,
                  title: "Honest reviews",
                  text: "Only patients with completed visits can review.",
                },
                {
                  icon: FileText,
                  title: "Printable receipts",
                  text: "Every paid visit has a clean receipt.",
                },
                {
                  icon: Moon,
                  title: "Dark & light modes",
                  text: "Easy on the eyes, day or night.",
                },
                {
                  icon: ShieldCheck,
                  title: "Role-based access",
                  text: "Patients, doctors and admins see only what they should.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border bg-surface-2/50 p-4"
                  >
                    <Icon className="h-4.5 w-4.5 text-brand-strong" />
                    <p className="mt-2.5 text-sm font-bold text-text">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
