import Link from "next/link";
import { ArrowRight, CalendarCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { StatsBand } from "@/components/home/StatsBand";
import { FeaturedDoctors } from "@/components/home/FeaturedDoctors";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyMediBook } from "@/components/home/WhyMediBook";
import { Specializations } from "@/components/home/Specializations";
import { Testimonials } from "@/components/home/Testimonials";
import { DoctorCta } from "@/components/home/DoctorCta";
import { Faq } from "@/components/home/Faq";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <StatsBand />
        <FeaturedDoctors />
        <HowItWorks />
        <WhyMediBook />
        <Specializations />
        <Testimonials />
        <DoctorCta />
        <Faq />

        {/* Final call to action */}
        <section className="container-page pb-6 pt-4">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-brand/25 gradient-soft px-6 py-14 text-center shadow-lift dark:bg-none dark:bg-surface-2 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dots opacity-60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/50 blur-3xl dark:bg-gold/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-12 h-56 w-56 rounded-full bg-gold/40 blur-3xl dark:bg-brand/10"
            />

            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-surface/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-strong backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Your health, on your schedule
              </span>

              <h2 className="mt-5 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-text sm:text-4xl lg:text-5xl">
                Your next appointment is{" "}
                <span className="text-gradient italic">a few clicks away.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-text-soft sm:text-base">
                Create a free account, pick a verified specialist and choose a
                time that works for you. We will take care of the rest.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/doctors" className="btn btn-primary btn-lg">
                  Find a doctor
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/register" className="btn btn-dark btn-lg">
                  Create free account
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-text-soft">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-strong" />
                  Verified specialists
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarCheck className="h-4 w-4 text-brand-strong" />
                  Real-time availability
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-strong" />
                  Stripe-secured payments
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
