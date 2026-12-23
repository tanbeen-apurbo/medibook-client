"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BadgeCheck,
  CalendarClock,
  Check,
  Circle,
  ExternalLink,
  ImagePlus,
  RefreshCw,
  Save,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import { PageHeader } from "@/components/dashboard/Widgets";
import {
  Avatar,
  Spinner,
  StarRating,
  StatusBadge,
} from "@/components/ui/Primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import {
  DAYS,
  DEFAULT_SLOTS,
  SPECIALIZATIONS,
  validateDoctorProfile,
} from "@/lib/validation";
import { formatTime } from "@/lib/format";

const EMPTY_FORM = {
  specialization: "",
  qualifications: "",
  hospital: "",
  experienceYears: "",
  consultationFee: "",
  bio: "",
  image: "",
};

const DEFAULT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function formFromProfile(profile) {
  return {
    specialization: profile.specialization || "",
    qualifications: profile.qualifications || "",
    hospital: profile.hospital || "",
    experienceYears:
      profile.experienceYears === 0 || profile.experienceYears
        ? String(profile.experienceYears)
        : "",
    consultationFee:
      profile.consultationFee === 0 || profile.consultationFee
        ? String(profile.consultationFee)
        : "",
    bio: profile.bio || "",
    image: profile.image || "",
  };
}

const VERIFY_TEXT = {
  verified: "Your profile is live and visible to patients. Changes you save appear right away.",
  pending: "An administrator will review your profile before patients can find you.",
  rejected: "Your profile was not approved. Review your details and contact support for a re-review.",
  suspended: "Your profile is hidden from patients. Contact support if you think this is a mistake.",
};

export default function DoctorProfilePage() {
  const { user, doctorProfile, refreshUser } = useDashboard();
  const { toast } = useToast();

  const hasProfile = Boolean(doctorProfile);

  const [form, setForm] = useState(hasProfile ? formFromProfile(doctorProfile) : EMPTY_FORM);
  const [createDays, setCreateDays] = useState(DEFAULT_DAYS);
  const [createSlots, setCreateSlots] = useState(DEFAULT_SLOTS);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Keep the form in sync whenever the saved profile changes
  // (after creating, saving, deleting or refreshing the account).
  useEffect(() => {
    if (doctorProfile) {
      setForm(formFromProfile(doctorProfile));
    }
  }, [doctorProfile]);

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
    if (serverError) setServerError("");
  };

  // ---------- Photo upload (ImgBB through our backend) ----------
  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImageError("");

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file (JPG, PNG or WebP).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError("That image is larger than 2 MB. Please choose a smaller one.");
      return;
    }

    setUploading(true);

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("We could not read that file."));
        reader.readAsDataURL(file);
      });

      const result = await apiFetch("/api/uploads/image", {
        method: "POST",
        body: JSON.stringify({ image: dataUrl }),
      });

      if (!result?.url) throw new Error("The image service did not return a link.");

      setForm((previous) => ({ ...previous, image: result.url }));
      toast("Photo uploaded. Save your profile to keep it.", "success");
    } catch (error) {
      setImageError(error?.message || "We could not upload that image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // ---------- Create availability toggles (only in create mode) ----------
  const toggleCreateDay = (day) => {
    setCreateDays((previous) =>
      previous.includes(day) ? previous.filter((item) => item !== day) : [...previous, day],
    );
    if (errors.days) setErrors((previous) => ({ ...previous, days: "" }));
  };

  const toggleCreateSlot = (slot) => {
    setCreateSlots((previous) =>
      previous.includes(slot) ? previous.filter((item) => item !== slot) : [...previous, slot],
    );
    if (errors.slots) setErrors((previous) => ({ ...previous, slots: "" }));
  };

  // ---------- Save ----------
  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const nextErrors = {};

    if (form.experienceYears === "" || !Number.isFinite(Number(form.experienceYears))) {
      nextErrors.experienceYears = "Enter your years of experience (0–60).";
    }
    if (form.consultationFee === "" || !Number.isFinite(Number(form.consultationFee))) {
      nextErrors.consultationFee = "Enter your consultation fee.";
    }

    Object.assign(nextErrors, validateDoctorProfile(form));

    if (!hasProfile) {
      if (createDays.length === 0) nextErrors.days = "Choose at least one day you are available.";
      if (createSlots.length === 0) nextErrors.slots = "Choose at least one time slot.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = {
        specialization: form.specialization,
        qualifications: form.qualifications.trim(),
        hospital: form.hospital.trim(),
        experienceYears: Number(form.experienceYears),
        consultationFee: Number(form.consultationFee),
        bio: form.bio.trim(),
        image: form.image.trim(),
      };

      if (!hasProfile) {
        payload.availableDays = DAYS.filter((day) => createDays.includes(day));
        payload.availableSlots = [...createSlots].sort();

        const result = await apiFetch("/api/doctors", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast(result?.message || "Doctor profile created.", "success");
      } else {
        const result = await apiFetch("/api/doctors/me", {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast(result?.message || "Doctor profile updated.", "success");
      }

      await refreshUser();
      setErrors({});
    } catch (error) {
      setServerError(error?.message || "We could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setForm(hasProfile ? formFromProfile(doctorProfile) : EMPTY_FORM);
    setErrors({});
    setServerError("");
    setImageError("");
  };

  // ---------- Delete profile ----------
  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);

    try {
      const result = await apiFetch("/api/doctors/me", { method: "DELETE" });
      toast(result?.message || "Doctor profile deleted.", "success");
      setDeleteOpen(false);
      setForm(EMPTY_FORM);
      await refreshUser();
    } catch (error) {
      toast(error?.message || "We could not delete your profile.", "error");
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  // ---------- Preview + completeness ----------
  const previewImage = form.image || (!hasProfile ? user?.image : "");
  const activeDays = hasProfile ? doctorProfile.availableDays || [] : createDays;
  const activeSlots = hasProfile ? doctorProfile.availableSlots || [] : createSlots;

  const checks = [
    { label: "Specialty selected", done: Boolean(form.specialization) },
    { label: "Clinic or hospital added", done: form.hospital.trim().length >= 2 },
    {
      label: "Experience and fee set",
      done:
        form.experienceYears !== "" &&
        Number.isFinite(Number(form.experienceYears)) &&
        Number(form.consultationFee) >= 1,
    },
    { label: "Bio of 20+ characters", done: form.bio.trim().length >= 20 },
    { label: "Qualifications added", done: Boolean(form.qualifications.trim()) },
    { label: "Clinic days chosen", done: activeDays.length > 0 },
    { label: "Time slots chosen", done: activeSlots.length > 0 },
  ];
  const completedCount = checks.filter((item) => item.done).length;
  const progress = Math.round((completedCount / checks.length) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="Doctor dashboard"
        title={hasProfile ? "My profile" : "Create your doctor profile"}
        description={
          hasProfile
            ? "Keep your professional details accurate and your profile photo friendly — patients rely on it."
            : "Tell patients about your expertise, clinic and availability. An admin reviews every profile before it goes live."
        }
        actions={
          <>
            {hasProfile && doctorProfile.verificationStatus === "verified" && (
              <Link href={`/doctors/${doctorProfile._id}`} className="btn btn-outline">
                <ExternalLink className="h-4 w-4" />
                View public page
              </Link>
            )}
            <Link href="/dashboard/doctor/availability" className="btn btn-primary">
              <CalendarClock className="h-4 w-4" />
              Availability
            </Link>
          </>
        }
      />

      {/* Verification status */}
      {hasProfile && (
        <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-border bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand-strong">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-text">
                Verification status
                <StatusBadge status={doctorProfile.verificationStatus} />
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {VERIFY_TEXT[doctorProfile.verificationStatus] ||
                  "Update your profile and availability to be ready for patients."}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* ============================ FORM ============================ */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <section className="card p-5 animate-fade-up sm:p-7">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
              <ImagePlus className="h-5 w-5 text-brand" />
              Profile photo
            </h2>
            <p className="mt-1 text-sm text-muted">
              A clear, friendly photo helps patients recognise you.
            </p>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar
                name={user?.name}
                image={previewImage}
                size="xl"
                className="!h-28 !w-28 !rounded-[1.9rem]"
              />

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor="doctor-photo-input"
                    className={`btn btn-outline btn-sm ${
                      uploading ? "pointer-events-none opacity-60" : "cursor-pointer"
                    }`}
                  >
                    {uploading ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploading ? "Uploading photo…" : form.image ? "Change photo" : "Upload photo"}
                  </label>
                  <input
                    id="doctor-photo-input"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={handlePhotoChange}
                    disabled={uploading}
                  />

                  {form.image && (
                    <button
                      type="button"
                      onClick={() => {
                        updateField("image", "");
                        setImageError("");
                      }}
                      disabled={uploading}
                      className="btn btn-ghost btn-sm"
                    >
                      Remove photo
                    </button>
                  )}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-muted">
                  JPG, PNG or WebP, up to 2 MB. Your photo is uploaded securely through ImgBB.
                  {!hasProfile && !form.image && " If you skip this, we use your account photo."}
                </p>

                {imageError && (
                  <p className="field-error" role="alert">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {imageError}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="card p-5 animate-fade-up delay-1 sm:p-7">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
              <Stethoscope className="h-5 w-5 text-brand" />
              Professional details
            </h2>
            <p className="mt-1 text-sm text-muted">
              These details appear on your public profile in the doctor directory.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="doctor-specialization" className="label">
                  Specialization
                </label>
                <select
                  id="doctor-specialization"
                  value={form.specialization}
                  onChange={(event) => updateField("specialization", event.target.value)}
                  className={`select ${errors.specialization ? "input-error" : ""}`}
                >
                  <option value="">Choose a specialty</option>
                  {SPECIALIZATIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {errors.specialization && (
                  <p className="field-error" role="alert">
                    {errors.specialization}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="doctor-qualifications" className="label">
                  Qualifications <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="doctor-qualifications"
                  type="text"
                  maxLength={200}
                  value={form.qualifications}
                  onChange={(event) => updateField("qualifications", event.target.value)}
                  placeholder="e.g. MBBS, MD (Cardiology)"
                  className="input"
                />
                {errors.qualifications && (
                  <p className="field-error" role="alert">
                    {errors.qualifications}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="doctor-hospital" className="label">
                  Hospital or clinic
                </label>
                <input
                  id="doctor-hospital"
                  type="text"
                  maxLength={150}
                  value={form.hospital}
                  onChange={(event) => updateField("hospital", event.target.value)}
                  placeholder="e.g. St. Mary Medical Center"
                  className={`input ${errors.hospital ? "input-error" : ""}`}
                />
                {errors.hospital && (
                  <p className="field-error" role="alert">
                    {errors.hospital}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="doctor-experience" className="label">
                  Years of experience
                </label>
                <input
                  id="doctor-experience"
                  type="number"
                  min="0"
                  max="60"
                  step="1"
                  value={form.experienceYears}
                  onChange={(event) => updateField("experienceYears", event.target.value)}
                  placeholder="e.g. 12"
                  className={`input ${errors.experienceYears ? "input-error" : ""}`}
                />
                {errors.experienceYears ? (
                  <p className="field-error" role="alert">
                    {errors.experienceYears}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-muted">Between 0 and 60 years.</p>
                )}
              </div>

              <div>
                <label htmlFor="doctor-fee" className="label">
                  Consultation fee (USD)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-brand-strong">
                    $
                  </span>
                  <input
                    id="doctor-fee"
                    type="number"
                    min="1"
                    max="10000"
                    step="1"
                    value={form.consultationFee}
                    onChange={(event) => updateField("consultationFee", event.target.value)}
                    placeholder="e.g. 90"
                    className={`input !pl-8 ${errors.consultationFee ? "input-error" : ""}`}
                  />
                </div>
                {errors.consultationFee ? (
                  <p className="field-error" role="alert">
                    {errors.consultationFee}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-muted">
                    What a patient pays per consultation.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="doctor-bio" className="label">
                  About you
                </label>
                <textarea
                  id="doctor-bio"
                  rows={5}
                  maxLength={1500}
                  value={form.bio}
                  onChange={(event) => updateField("bio", event.target.value)}
                  placeholder="Introduce yourself to patients: your approach to care, areas of interest and what a first visit is like."
                  className={`input resize-y leading-relaxed ${errors.bio ? "input-error" : ""}`}
                />
                <div className="mt-1.5 flex items-start justify-between gap-3">
                  {errors.bio ? (
                    <p className="field-error !mt-0" role="alert">
                      {errors.bio}
                    </p>
                  ) : (
                    <p className="text-xs text-muted">
                      At least 20 characters. Write like you would speak to a patient.
                    </p>
                  )}
                  <span className="shrink-0 text-xs font-semibold text-muted">
                    {form.bio.length}/1500
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Availability is only collected while creating the profile.
              Later it is managed from the dedicated Availability page. */}
          {!hasProfile && (
            <section className="card p-5 animate-fade-up delay-2 sm:p-7">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
                <CalendarClock className="h-5 w-5 text-brand" />
                Availability
              </h2>
              <p className="mt-1 text-sm text-muted">
                Pick the days you hold clinic and the time slots patients can book. You can
                fine-tune these any time from the Availability page.
              </p>

              <div className="mt-6">
                <p className="label">Clinic days</p>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day) => {
                    const active = createDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleCreateDay(day)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold transition-all duration-200 ${
                          active
                            ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                            : "border-border bg-surface text-text-soft hover:border-brand hover:text-brand-strong"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                {errors.days && (
                  <p className="field-error" role="alert">
                    {errors.days}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="label !mb-0">Time slots</p>
                  <p className="text-xs font-semibold text-muted">
                    {createSlots.length} selected
                  </p>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {DEFAULT_SLOTS.map((slot) => {
                    const active = createSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleCreateSlot(slot)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-200 ${
                          active
                            ? "border-brand/50 bg-brand/15 text-brand-strong"
                            : "border-border bg-surface text-muted hover:border-brand hover:text-text"
                        }`}
                      >
                        {formatTime(slot)}
                      </button>
                    );
                  })}
                </div>
                {errors.slots && (
                  <p className="field-error" role="alert">
                    {errors.slots}
                  </p>
                )}
              </div>
            </section>
          )}

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              {hasProfile && (
                <button type="button" onClick={resetForm} className="btn btn-ghost" disabled={saving}>
                  <RefreshCw className="h-4 w-4" />
                  Reset changes
                </button>
              )}
            </div>
            <button type="submit" disabled={saving || uploading} className="btn btn-primary btn-lg">
              {saving ? (
                <>
                  <Spinner className="h-4 w-4" />
                  {hasProfile ? "Saving changes…" : "Creating profile…"}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {hasProfile ? "Save changes" : "Create my profile"}
                </>
              )}
            </button>
          </div>
        </form>

        {/* ============================ SIDEBAR ============================ */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* Live preview */}
          <section className="card relative overflow-hidden p-5 animate-fade-up delay-1 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-brand/15 blur-3xl"
            />
            <div className="relative">
              <p className="eyebrow">Profile preview</p>

              <div className="mt-4 flex items-center gap-4">
                <Avatar
                  name={user?.name}
                  image={previewImage}
                  size="lg"
                  className="!rounded-3xl"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-semibold leading-tight text-text">
                    Dr. {user?.name}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-brand-strong">
                    {form.specialization || "Your specialty"}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <StarRating value={doctorProfile?.rating || 0} size={13} />
                    <span className="text-xs font-semibold text-muted">
                      {doctorProfile?.rating ? Number(doctorProfile.rating).toFixed(1) : "New"}
                    </span>
                  </div>
                </div>
              </div>

              <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted">Clinic</dt>
                  <dd className="text-right font-semibold text-text">
                    {form.hospital.trim() || "Not added yet"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted">Experience</dt>
                  <dd className="text-right font-semibold text-text">
                    {form.experienceYears !== "" ? `${form.experienceYears} years` : "Not set"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted">Consultation</dt>
                  <dd className="text-right font-semibold text-text">
                    {form.consultationFee !== "" ? formatCurrency(Number(form.consultationFee)) : "Not set"}
                  </dd>
                </div>
              </dl>

              {form.bio.trim() && (
                <p className="mt-4 line-clamp-4 rounded-2xl border border-border bg-surface-2/50 p-3.5 text-xs leading-relaxed text-text-soft">
                  {form.bio.trim()}
                </p>
              )}
            </div>
          </section>

          {/* Completeness checklist */}
          <section className="card p-5 animate-fade-up delay-2 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-text">Profile strength</h2>
              <span className="text-sm font-bold text-brand-strong">{progress}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full gradient-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <ul className="mt-4 space-y-2.5">
              {checks.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-sm">
                  {item.done ? (
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-border-strong" />
                  )}
                  <span className={item.done ? "text-text-soft" : "text-muted"}>{item.label}</span>
                </li>
              ))}
            </ul>

            {hasProfile && doctorProfile.availableDays?.length > 0 && (
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                  Clinic days
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DAYS.filter((day) => doctorProfile.availableDays.includes(day)).map((day) => (
                    <span
                      key={day}
                      className="rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-text-soft"
                    >
                      {day.slice(0, 3)}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted">
                  {doctorProfile.availableSlots?.length || 0} time slots per clinic day.
                </p>
              </div>
            )}
          </section>

          {/* How verification works */}
          <section className="card p-5 animate-fade-up delay-3 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold text-text">
              <BadgeCheck className="h-4 w-4 text-brand-strong" />
              How verification works
            </h2>
            <ol className="mt-4 space-y-3.5">
              {[
                {
                  icon: UserRound,
                  title: "Complete your profile",
                  text: "Fill in your specialty, clinic, fee, bio and availability.",
                },
                {
                  icon: ShieldCheck,
                  title: "Admin review",
                  text: "A MediBook administrator checks that everything is accurate.",
                },
                {
                  icon: Stethoscope,
                  title: "Go live",
                  text: "Verified doctors appear in search and can receive bookings.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-strong">
                    <step.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-text">
                      <span className="mr-1.5 text-brand-strong">{index + 1}.</span>
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Danger zone */}
          {hasProfile && (
            <section className="rounded-3xl border border-rose-500/25 bg-rose-500/[0.04] p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
                <Trash2 className="h-4 w-4" />
                Delete profile
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Permanently remove your doctor profile and hide it from patients. This only
                works while you have no pending or approved appointments.
              </p>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="btn btn-outline btn-sm mt-4 !border-rose-500/40 !text-rose-600 hover:!bg-rose-500/10 dark:!text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete my profile
              </button>
            </section>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete your doctor profile?"
        message="Patients will no longer be able to find or book you. Your appointments and payments stay on record. This cannot be undone."
        confirmLabel="Delete profile"
        cancelLabel="Keep my profile"
        danger
      />
    </div>
  );
}
