"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Stethoscope,
  User,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Avatar, Field, Spinner } from "@/components/ui/Primitives";
import { useToast } from "@/components/providers/ToastProvider";
import { signIn, signUp } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { validateRegisterForm } from "@/lib/validation";

function safeNextPath(value) {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.startsWith("/login") || value.startsWith("/register")) return null;
  return value;
}

function scorePassword(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(4, score);
}

const STRENGTH_META = [
  { label: "Too short", color: "bg-rose-500", width: "w-[8%]" },
  { label: "Weak", color: "bg-orange-500", width: "w-1/4" },
  { label: "Fair", color: "bg-amber-500", width: "w-1/2" },
  { label: "Good", color: "bg-lime-500", width: "w-3/4" },
  { label: "Strong", color: "bg-emerald-500", width: "w-full" },
];

const ROLE_OPTIONS = [
  {
    value: "patient",
    title: "I'm a patient",
    description: "Find doctors and book visits",
    icon: User,
  },
  {
    value: "doctor",
    title: "I'm a doctor",
    description: "Publish your profile and availability",
    icon: Stethoscope,
  },
];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const { toast } = useToast();

  const initialRole = searchParams.get("role") === "doctor" ? "doctor" : "patient";

  const [role, setRole] = useState(initialRole);
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState({ preview: "", dataUrl: "" });
  const [imageError, setImageError] = useState("");

  const strength = useMemo(() => scorePassword(values.password), [values.password]);
  const strengthMeta = STRENGTH_META[strength];

  const updateField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
    if (formError) setFormError("");
  };

  // The upload API needs a signed-in JWT, so we keep the chosen photo as a
  // local preview + data URL and upload it to ImgBB right after sign-up.
  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImageError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setImageError("Please choose a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError("That image is larger than 2 MB. Please choose a smaller one.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setAvatar({ preview: reader.result, dataUrl: reader.result });
    };
    reader.onerror = () => {
      setImageError("We could not read that file. Please try another one.");
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    setAvatar({ preview: "", dataUrl: "" });
    setImageError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateRegisterForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);

    try {
      const result = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      if (result.error) {
        const message = result.error.message || "";
        setFormError(
          message.toLowerCase().includes("exist")
            ? "An account with this email already exists. Try signing in instead."
            : message || "We could not create your account. Please try again.",
        );
        return;
      }

      // Upload the optional profile photo to ImgBB through our backend.
      // A session now exists, so apiFetch can attach the JWT.
      let imageUrl = "";

      if (avatar.dataUrl) {
        try {
          const upload = await apiFetch("/api/uploads/image", {
            method: "POST",
            body: JSON.stringify({ image: avatar.dataUrl }),
          });

          if (upload?.url) imageUrl = upload.url;
        } catch (error) {
          // An optional photo must never stop the account from being created.
          toast(
            error?.message ||
              "Your photo could not be uploaded, but your account is ready.",
            "info",
          );
        }
      }

      // Save the chosen role (patient or doctor) and photo in MongoDB once.
      await apiFetch("/api/users/sync", {
        method: "POST",
        body: JSON.stringify({
          requestedRole: role,
          ...(imageUrl ? { image: imageUrl } : {}),
        }),
      });

      router.replace(nextPath || `/dashboard/${role}`);
      router.refresh();
    } catch (error) {
      setFormError(
        error.message ||
          "Your account was created, but we could not finish setup. Please sign in.",
      );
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
        errorCallbackURL: "/register",
      });
    } catch {
      setGoogleLoading(false);
      setFormError("Google sign-up could not be started. Please try again.");
    }
  };

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Join MediBook
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-text">
          Create your <span className="text-gradient italic">account</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Free to join. Book verified specialists, pay securely and keep every
          visit organized.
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

        {/* Account type */}
        <div className="mt-7">
          <p className="label">I am joining as</p>
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = role === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  aria-pressed={selected}
                  className={`group relative cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200 ${
                    selected
                      ? "border-brand bg-brand/10 shadow-[0_0_0_3px_var(--ring)]"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl transition-colors ${
                      selected
                        ? "gradient-primary text-[#1f1707]"
                        : "bg-surface-2 text-brand-strong"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-sm font-bold text-text">{option.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">
                    {option.description}
                  </p>
                  {selected && (
                    <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full gradient-primary text-[#1f1707]">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {role === "doctor" && (
            <p className="mt-2.5 rounded-xl border border-brand/20 bg-brand/5 px-3.5 py-2.5 text-xs leading-relaxed text-brand-strong">
              After signing up you can create your professional profile. An admin
              reviews it before it appears in search.
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="flex items-center gap-4">
            <Avatar
              name={values.name || "New user"}
              image={avatar.preview}
              size="lg"
              className="!h-16 !w-16 !rounded-full"
            />
            <div className="min-w-0 flex-1">
              <p className="label">
                Profile photo{" "}
                <span className="font-medium normal-case tracking-normal text-muted">
                  (optional)
                </span>
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <label
                  htmlFor="register-avatar"
                  className={`btn btn-outline btn-sm ${
                    submitting ? "pointer-events-none opacity-60" : "cursor-pointer"
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  {avatar.preview ? "Change photo" : "Add photo"}
                </label>
                <input
                  id="register-avatar"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={handleAvatarChange}
                  disabled={submitting}
                />
                {avatar.preview && (
                  <button
                    type="button"
                    onClick={removeAvatar}
                    disabled={submitting}
                    className="btn btn-ghost btn-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                JPG, PNG or WebP up to 2 MB. Uploaded to ImgBB when you create your
                account.
              </p>
              {imageError && (
                <p className="field-error mt-1.5" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {imageError}
                </p>
              )}
            </div>
          </div>

          <Field label="Full name" htmlFor="register-name" error={errors.name}>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={`input pl-11 ${errors.name ? "input-error" : ""}`}
              />
            </div>
          </Field>

          <Field label="Email address" htmlFor="register-email" error={errors.email}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                className={`input pl-11 ${errors.email ? "input-error" : ""}`}
              />
            </div>
          </Field>

          <Field label="Password" htmlFor="register-password" error={errors.password}>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                className={`input px-11 ${errors.password ? "input-error" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {values.password && (
              <div className="mt-2 flex items-center gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${strengthMeta.color} ${strengthMeta.width}`}
                  />
                </div>
                <span className="w-16 text-right text-[11px] font-semibold text-muted">
                  {strengthMeta.label}
                </span>
              </div>
            )}
          </Field>

          <Field
            label="Confirm password"
            htmlFor="register-confirm"
            error={errors.confirmPassword}
          >
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={values.confirmPassword}
                onChange={(event) => updateField("confirmPassword", event.target.value)}
                className={`input pl-11 ${errors.confirmPassword ? "input-error" : ""}`}
              />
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
                Creating your account…
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            or sign up with
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleButton
          onClick={handleGoogle}
          loading={googleLoading}
          disabled={submitting}
          label="Sign up with Google"
        />
        <p className="mt-2 text-center text-[11px] text-muted">
          Google sign-up creates a patient account by default.
        </p>

        <p className="mt-7 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            href={`/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
            className="font-bold text-brand-strong underline decoration-brand/40 underline-offset-4 transition-colors hover:text-brand"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <Spinner className="h-7 w-7 text-brand" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
