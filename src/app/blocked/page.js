"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, Mail, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Spinner } from "@/components/ui/Primitives";
import { signOut } from "@/lib/auth-client";
import { useState } from "react";

export default function BlockedPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch {
      // Even if the network call fails, we still send the visitor home.
    } finally {
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-bg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/10 blur-3xl" />
      </div>

      <header className="container-page flex h-[74px] items-center justify-between">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="container-page flex flex-1 items-center justify-center py-12">
        <div className="card relative w-full max-w-lg overflow-hidden p-8 text-center animate-fade-up sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-rose-500/15 blur-3xl"
          />
          <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-[1.75rem] border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300">
            <ShieldAlert className="h-9 w-9" />
          </div>

          <h1 className="relative mt-6 font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl">
            Your account has been{" "}
            <span className="italic text-rose-600 dark:text-rose-400">blocked</span>
          </h1>

          <p className="relative mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base">
            Access to MediBook has been paused by an administrator. Any
            appointments, payments or reviews on the account are safe and will
            be there if access is restored.
          </p>

          <div className="relative mt-6 flex items-start gap-3 rounded-2xl border border-border bg-surface-2/50 p-4 text-left text-sm leading-relaxed text-text-soft">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p>
              Think this was a mistake? Email{" "}
              <a
                href="mailto:hello@medibook.health"
                className="font-bold text-brand-strong underline decoration-brand/40 underline-offset-4"
              >
                hello@medibook.health
              </a>{" "}
              and our team will review your account.
            </p>
          </div>

          <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="btn btn-primary btn-lg"
            >
              {busy ? <Spinner className="h-4 w-4" /> : <LogOut className="h-4 w-4" />}
              {busy ? "Signing out…" : "Sign out"}
            </button>
            <Link href="/" className="btn btn-outline btn-lg">
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </div>
        </div>
      </main>

      <footer className="container-page pb-8 text-center text-xs text-muted">
        MediBook keeps patients and doctors safe with clear, fair moderation.
      </footer>
    </div>
  );
}
