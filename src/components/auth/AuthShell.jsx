import Link from "next/link";
import { CalendarCheck, HeartPulse, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Verified specialists",
    text: "Every doctor is reviewed before their profile goes live.",
  },
  {
    icon: CalendarCheck,
    title: "Real availability",
    text: "See the exact days and times a doctor is free.",
  },
  {
    icon: HeartPulse,
    title: "One place for every visit",
    text: "Bookings, payments, receipts and reviews in one dashboard.",
  },
];

// Shared layout for /login and /register.
export function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen bg-bg lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      {/* Left brand panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-[#120e07] p-10 text-[#fbf4e3] lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#fdcb23]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-[#cc8c05]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid opacity-30"
        />

        <div className="relative">
          <Logo onDark />
        </div>

        <div className="relative my-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#fdcb23]/30 bg-[#fdcb23]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fdcb23]">
            Care that fits your life
          </span>

          <h2 className="mt-6 max-w-md font-display text-4xl font-semibold leading-[1.06] tracking-tight xl:text-[2.9rem]">
            The calmer way to see a{" "}
            <span className="italic text-[#fdcb23]">doctor.</span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#c9bda3]">
            Search trusted specialists, pick a time that suits you, and pay
            securely — all in a few minutes.
          </p>

          <ul className="mt-9 space-y-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#fdcb23]/15 text-[#fdcb23]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#fbf4e3]">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#c9bda3]">
                      {item.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex -space-x-2">
            {["SM", "AK", "JT"].map((initials, index) => (
              <span
                key={initials}
                className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#120e07] bg-gradient-to-br from-[#fdcb23] to-[#cc8c05] text-[11px] font-bold text-[#1f1707]"
                style={{ zIndex: 3 - index }}
              >
                {initials}
              </span>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-[#c9bda3]">
            <span className="font-bold text-[#fbf4e3]">Real reviews</span> from
            patients after completed visits.
          </p>
        </div>
      </aside>

      {/* Right form area */}
      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between gap-3 p-5 sm:px-8 lg:justify-end lg:py-7">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn btn-ghost btn-sm">
              Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-[440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
