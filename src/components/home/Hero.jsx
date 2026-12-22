"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CirclePlay,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Star,
} from "lucide-react";
import { DoctorIllustration } from "@/components/home/DoctorIllustration";
import { API_URL, buildQuery } from "@/lib/api";

const POPULAR = ["Cardiologist", "Dermatologist", "Pediatrician", "Neurologist"];

export function Hero() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [specializations, setSpecializations] = useState([]);

  // Load the real list of specializations for the dropdown.
  useEffect(() => {
    let cancelled = false;

    fetch(`${API_URL}/api/doctors/specializations`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data?.specializations) {
          setSpecializations(data.specializations);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = buildQuery({
      search: search.trim(),
      specialization,
    });
    router.push(`/doctors${query}`);
  };

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
      {/* Decorative background: warm glows + subtle grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)]" />
        <div
          className="absolute -left-40 top-0 h-[480px] w-[480px] rounded-full blur-3xl"
          style={{ background: "var(--hero-glow-1)" }}
        />
        <div
          className="absolute -right-32 top-40 h-[520px] w-[520px] rounded-full blur-3xl"
          style={{ background: "var(--hero-glow-2)" }}
        />
        <div className="absolute left-1/2 top-0 h-px w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-brand/40 to-transparent" />
      </div>

      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
        {/* ------------------------------------------------ Left */}
        <div className="relative">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-strong">
            <Sparkles className="h-3.5 w-3.5" />
            Modern care, booked in minutes
          </span>

          <h1 className="mt-6 animate-fade-up font-display text-[2.65rem] font-semibold leading-[1.02] tracking-tight text-text delay-1 sm:text-6xl xl:text-[4.45rem]">
            Find the right doctor.
            <br />
            <span className="text-gradient font-medium italic">Book the time</span>{" "}
            that fits your life.
          </h1>

          <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-muted delay-2 sm:text-lg">
            MediBook brings verified specialists, real availability and secure
            payment into one calm experience — so you can spend less time
            coordinating and more time getting better.
          </p>

          <div className="mt-8 flex animate-fade-up flex-col gap-3 delay-3 sm:flex-row sm:items-center">
            <Link href="/doctors" className="btn btn-primary btn-lg">
              Find a doctor
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#how-it-works" className="btn btn-outline btn-lg">
              <CirclePlay className="h-4 w-4" />
              See how it works
            </Link>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 flex animate-fade-up flex-col gap-2 rounded-[1.75rem] border border-border bg-surface p-2.5 shadow-card delay-4 sm:flex-row sm:items-center sm:rounded-full sm:p-2"
            role="search"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3 sm:px-4">
              <Search className="h-4 w-4 shrink-0 text-brand" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Doctor, specialty or clinic"
                aria-label="Search doctors by name, specialty or clinic"
                className="w-full bg-transparent py-2.5 text-sm text-text outline-none placeholder:text-muted/80"
              />
            </div>

            <div className="flex items-center gap-2 rounded-full bg-surface-2/70 px-3 sm:w-48 sm:bg-transparent sm:px-3">
              <Stethoscope className="h-4 w-4 shrink-0 text-brand" />
              <select
                value={specialization}
                onChange={(event) => setSpecialization(event.target.value)}
                aria-label="Filter by specialty"
                className="w-full cursor-pointer appearance-none bg-transparent py-2.5 text-sm text-text outline-none"
              >
                <option value="">All specialties</option>
                {specializations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary sm:px-6">
              <Search className="h-4 w-4" />
              Search
            </button>
          </form>

          <div className="mt-4 flex animate-fade-up flex-wrap items-center gap-2 text-xs text-muted delay-5">
            <span className="font-semibold">Popular:</span>
            {POPULAR.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  router.push(`/doctors${buildQuery({ specialization: item })}`)
                }
                className="cursor-pointer rounded-full border border-border bg-surface/70 px-3 py-1 font-medium text-text-soft transition-colors hover:border-brand hover:text-brand-strong"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* ------------------------------------------------ Right visual */}
        <div className="relative mx-auto w-full max-w-[560px] animate-fade-up delay-2">
          <div className="hero-panel relative overflow-hidden rounded-[2.75rem] border border-brand/25 p-5 shadow-lift sm:p-7">
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-70" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gold/30 blur-3xl"
            />

            <div className="relative flex items-center justify-between gap-3">
              <span className="badge badge-gold backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified care network
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-strong/80">
                MediBook
              </span>
            </div>

            <DoctorIllustration className="relative mx-auto mt-1 w-[92%] max-w-[430px] animate-float-slow drop-shadow-[0_28px_38px_rgba(110,74,0,0.2)]" />

            <div className="relative mt-1 flex items-center justify-between gap-3 rounded-2xl border border-brand/15 bg-surface/70 px-4 py-3 backdrop-blur">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl gradient-primary text-[#1f1707]">
                  <CalendarCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-text">Same-week appointments</p>
                  <p className="text-[11px] text-muted">
                    Real-time availability from every clinic
                  </p>
                </div>
              </div>
              <span className="hidden items-center gap-1 text-xs font-bold text-text sm:flex">
                <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
                Patient rated
              </span>
            </div>
          </div>

          {/* Floating card: next available */}
          <div className="absolute -left-1 top-20 hidden animate-float items-center gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-lift backdrop-blur sm:flex lg:-left-9">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                Next available
              </p>
              <p className="text-sm font-bold text-text">Cardiology · Tomorrow</p>
              <p className="text-[11px] text-muted">9:30 AM · Dr. Mitchell</p>
            </div>
          </div>

          {/* Floating card: confirmed */}
          <div className="absolute -bottom-5 right-1 flex animate-float items-center gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-lift backdrop-blur [animation-delay:1.4s] sm:right-4 lg:-right-7">
            <span className="grid h-10 w-10 place-items-center rounded-xl gradient-primary text-[#1f1707]">
              <Check className="h-5 w-5" strokeWidth={3} />
            </span>
            <div>
              <p className="text-sm font-bold text-text">Appointment confirmed</p>
              <p className="text-[11px] text-muted">Paid securely · Receipt ready</p>
            </div>
          </div>

          {/* tiny sparkle badge */}
          <div className="absolute right-6 top-8 hidden animate-float-slow items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-bold text-text shadow-card [animation-delay:0.6s] md:flex">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            Loved by patients
          </div>
        </div>
      </div>
    </section>
  );
}
