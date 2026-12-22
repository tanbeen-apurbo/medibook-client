import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCog, TrendingUp } from "lucide-react";

const POINTS = [
  { icon: CalendarCog, text: "Set your own days and time slots in seconds" },
  { icon: BadgeCheck, text: "Review and approve appointment requests in one click" },
  { icon: TrendingUp, text: "Track earnings, ratings and upcoming visits" },
];

export function DoctorCta() {
  return (
    <section id="for-doctors" className="container-page py-16 sm:py-20">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-[#141008] px-6 py-12 text-[#fbf4e3] shadow-lift sm:px-12 sm:py-16">
        {/* golden atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#fdcb23]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#cc8c05]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#fdcb23]/30 bg-[#fdcb23]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fdcb23]">
              For doctors
            </span>
            <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              Your practice, beautifully organized.{" "}
              <span className="italic text-[#fdcb23]">Patients, booked.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#c9bda3] sm:text-base">
              Join MediBook as a specialist, publish your availability and let
              patients come to you. You stay in control of every appointment.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register?role=doctor"
                className="btn btn-primary btn-lg"
              >
                Join as a doctor
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="btn btn-lg border border-white/15 bg-white/5 text-[#fbf4e3] transition-colors hover:border-[#fdcb23]/50 hover:bg-white/10"
              >
                Doctor sign in
              </Link>
            </div>
          </div>

          <ul className="space-y-3">
            {POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.text}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-sm"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#fdcb23]/15 text-[#fdcb23]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium text-[#e9dfca]">{point.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
