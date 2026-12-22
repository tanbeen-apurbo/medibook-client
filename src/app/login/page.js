"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Field, Spinner } from "@/components/ui/Primitives";
import { signIn, signOut } from "@/lib/auth-client";
import { apiFetch, ApiError } from "@/lib/api";
import { validateLoginForm } from "@/lib/validation";

const DEMO_ACCOUNTS = [
  { label: "Patient", email: "patient@medibook.com" },
  { label: "Doctor", email: "sarah.mitchell@medibook.com" },
  { label: "Admin", email: "admin@medibook.com" },
];

function safeNextPath(value) {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.startsWith("/login") || value.startsWith("/register")) return null;
  return value;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
    if (formError) setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateLoginForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);

    try {
      const result = await signIn.email({
        email: values.email.trim(),
        password: values.password,
      });

      if (result.error) {
        setFormError(
          result.error.message ||
            "We could not sign you in. Check your email and password.",
        );
        return;
      }

      // Ask the Express API for the application role (stored in MongoDB).
      const data = await apiFetch("/api/users/sync", {
        method: "POST",
        body: JSON.stringify({}),
      });

      const role = data.user.role || "patient";
      router.replace(nextPath || `/dashboard/${role}`);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        await signOut().catch(() => {});
        setFormError(
          "Your account has been blocked. Please contact the MediBook team.",
        );
      } else {
        setFormError(error.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError("");
    setGoogleLoading(true);

    try {
      await signIn.social({
        provider: "google",
        callbackURL: nextPath || "/dashboard",
        errorCallbackURL: "/login",
      });
    } catch {
      setGoogleLoading(false);
      setFormError("Google sign-in could not be started. Please try again.");
    }
  };

  const fillDemo = (email) => {
    setValues({ email, password: "MediBook@123" });
    setErrors({});
    setFormError("");
  };

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Welcome back
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-text">
          Sign in to <span className="text-gradient italic">MediBook</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Pick up where you left off — your appointments, payments and reviews
          are waiting.
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <Field label="Email address" htmlFor="login-email" error={errors.email}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                className={`input pl-11 ${errors.email ? "input-error" : ""}`}
              />
            </div>
          </Field>

          <Field label="Password" htmlFor="login-password" error={errors.password}>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                className={`input px-11 ${errors.password ? "input-error" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </Field>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-lg w-full"
          >
            {submitting ? (
              <>
                <Spinner className="h-4 w-4" />
                Signing you in…
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            or continue with
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleButton
          onClick={handleGoogle}
          loading={googleLoading}
          disabled={submitting}
        />

        <p className="mt-7 text-center text-sm text-muted">
          New to MediBook?{" "}
          <Link
            href={`/register${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
            className="font-bold text-brand-strong underline decoration-brand/40 underline-offset-4 transition-colors hover:text-brand"
          >
            Create an account
          </Link>
        </p>

        {/* Demo accounts for quick reviewer testing */}
        <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface-2/50 p-4">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-strong" />
            Explore with a demo account
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemo(account.email)}
                className="cursor-pointer rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-text-soft transition-all hover:-translate-y-0.5 hover:border-brand hover:text-brand-strong"
              >
                {account.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Fills the form with a seeded demo account. Password:{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text">
              MediBook@123
            </code>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <Spinner className="h-7 w-7 text-brand" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
