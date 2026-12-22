import Link from "next/link";
import { ArrowLeft, Compass, Search, Stethoscope } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />

      <main className="relative flex-1 overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
          <div className="absolute left-1/2 top-1/3 h-[460px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/15 blur-3xl" />
        </div>

        <section className="container-page flex flex-col items-center py-20 text-center sm:py-28">
          <div className="relative animate-fade-up">
            <p className="font-display text-[7rem] font-semibold leading-none tracking-tight text-gradient sm:text-[10rem]">
              404
            </p>
            <span className="absolute -right-4 top-2 grid h-14 w-14 rotate-12 place-items-center rounded-2xl border border-border bg-surface text-brand-strong shadow-card sm:-right-8">
              <Stethoscope className="h-6 w-6" />
            </span>
          </div>

          <span className="eyebrow mt-4 animate-fade-up delay-1">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Page not found
          </span>
          <h1 className="mt-3 max-w-2xl animate-fade-up font-display text-3xl font-semibold leading-tight tracking-tight text-text delay-1 sm:text-5xl">
            This page seems to have{" "}
            <span className="text-gradient italic">stepped out</span> of the clinic.
          </h1>
          <p className="mt-4 max-w-lg animate-fade-up text-sm leading-relaxed text-muted delay-2 sm:text-base">
            The link may be broken or the page may have moved. Let&apos;s get
            you back to something helpful — your health should never feel
            lost.
          </p>

          <div className="mt-8 flex animate-fade-up flex-col gap-3 delay-3 sm:flex-row">
            <Link href="/" className="btn btn-primary btn-lg">
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
            <Link href="/doctors" className="btn btn-outline btn-lg">
              <Search className="h-4 w-4" />
              Find a doctor
            </Link>
            <Link href="/dashboard" className="btn btn-ghost btn-lg">
              <Compass className="h-4 w-4" />
              My dashboard
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
