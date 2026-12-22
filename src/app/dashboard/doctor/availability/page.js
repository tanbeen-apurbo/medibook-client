"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarClock,
  CalendarDays,
  Check,
  Clock,
  Plus,
  RefreshCw,
  Save,
  Stethoscope,
  X,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import { PageHeader } from "@/components/dashboard/Widgets";
import { EmptyState, Spinner, StatusBadge } from "@/components/ui/Primitives";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/api";
import { formatTime } from "@/lib/format";
import { DAYS, DEFAULT_SLOTS } from "@/lib/validation";

export default function DoctorAvailabilityPage() {
  const { doctorProfile, refreshUser } = useDashboard();
  const { toast } = useToast();

  const [days, setDays] = useState(doctorProfile?.availableDays || []);
  const [slots, setSlots] = useState(doctorProfile?.availableSlots || []);
  const [customSlot, setCustomSlot] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Reload the editor whenever the saved profile changes.
  useEffect(() => {
    if (!doctorProfile) return;
    setDays(doctorProfile.availableDays || []);
    setSlots(doctorProfile.availableSlots || []);
  }, [doctorProfile]);

  // Common slots that are not in the preset list (e.g. previously added
  // custom times) still show up in the "selected" list below.
  const extraPresets = useMemo(
    () => DEFAULT_SLOTS.filter((slot) => slots.includes(slot)),
    [slots],
  );
  void extraPresets;

  if (!doctorProfile) {
    return (
      <div>
        <PageHeader
          eyebrow="Doctor dashboard"
          title="Availability"
          description="Choose when patients can book you."
        />
        <EmptyState
          icon={Stethoscope}
          title="Create your doctor profile first"
          description="You need a doctor profile before you can publish clinic days and time slots."
          action={
            <Link href="/dashboard/doctor/profile" className="btn btn-primary">
              Create my profile
            </Link>
          }
        />
      </div>
    );
  }

  const isDirty = () => {
    const savedDays = doctorProfile.availableDays || [];
    const savedSlots = doctorProfile.availableSlots || [];
    if (days.length !== savedDays.length || slots.length !== savedSlots.length) return true;
    return (
      days.some((day) => !savedDays.includes(day)) ||
      slots.some((slot) => !savedSlots.includes(slot))
    );
  };

  const toggleDay = (day) => {
    setDays((previous) =>
      previous.includes(day) ? previous.filter((item) => item !== day) : [...previous, day],
    );
    if (errors.days) setErrors((previous) => ({ ...previous, days: "" }));
    if (serverError) setServerError("");
  };

  const toggleSlot = (slot) => {
    setSlots((previous) =>
      previous.includes(slot)
        ? previous.filter((item) => item !== slot)
        : [...previous, slot].sort(),
    );
    if (errors.slots) setErrors((previous) => ({ ...previous, slots: "" }));
    if (serverError) setServerError("");
  };

  const addCustomSlot = (event) => {
    event.preventDefault();
    const value = customSlot.trim();

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      setErrors((previous) => ({
        ...previous,
        custom: "Please choose a valid time, for example 1:30 PM.",
      }));
      return;
    }

    // Round to the nearest 5 minutes so the value matches the HH:MM format.
    const [hour, minute] = value.split(":").map(Number);
    const rounded = `${String(hour).padStart(2, "0")}:${String(Math.round(minute / 5) * 5 % 60).padStart(2, "0")}`;

    if (slots.includes(value) || slots.includes(rounded)) {
      setErrors((previous) => ({
        ...previous,
        custom: "That time slot is already in your list.",
      }));
      return;
    }

    setSlots((previous) => [...previous, value].sort());
    setCustomSlot("");
    setErrors((previous) => ({ ...previous, custom: "", slots: "" }));
    if (serverError) setServerError("");
  };

  const selectWeekdays = () => {
    setDays(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
    setErrors((previous) => ({ ...previous, days: "" }));
  };

  const selectAllPresets = () => {
    setSlots((previous) => [...new Set([...previous, ...DEFAULT_SLOTS])].sort());
    setErrors((previous) => ({ ...previous, slots: "" }));
  };

  const resetChanges = () => {
    setDays(doctorProfile.availableDays || []);
    setSlots(doctorProfile.availableSlots || []);
    setCustomSlot("");
    setErrors({});
    setServerError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const nextErrors = {};
    if (days.length === 0) nextErrors.days = "Choose at least one clinic day.";
    if (slots.length === 0) nextErrors.slots = "Choose at least one time slot.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const orderedDays = DAYS.filter((day) => days.includes(day));
      const orderedSlots = [...slots].sort();

      const result = await apiFetch("/api/doctors/me/availability", {
        method: "PATCH",
        body: JSON.stringify({ availableDays: orderedDays, availableSlots: orderedSlots }),
      });

      toast(result?.message || "Availability updated.", "success");
      await refreshUser();
    } catch (error) {
      setServerError(error?.message || "We could not save your availability. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const orderedDays = DAYS.filter((day) => days.includes(day));
  const dirty = isDirty();

  return (
    <div>
      <PageHeader
        eyebrow="Doctor dashboard"
        title="Availability"
        description="Choose the days you hold clinic and the time slots patients can book. Changes apply immediately to new bookings."
        actions={
          <>
            <Link href="/dashboard/doctor/profile" className="btn btn-outline">
              Back to profile
            </Link>
            <button
              type="submit"
              form="availability-form"
              disabled={saving || !dirty}
              className="btn btn-primary"
            >
              {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {saving ? "Saving…" : "Save availability"}
            </button>
          </>
        }
      />

      {/* Status summary */}
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-border bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand-strong">
            <CalendarClock className="h-5 w-5" />
          </span>
          <div>
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-text">
              {doctorProfile.verificationStatus === "verified"
                ? "Your schedule is live"
                : "Your schedule is saved"}
              <StatusBadge status={doctorProfile.verificationStatus} />
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {doctorProfile.verificationStatus === "verified"
                ? "Patients can book any open slot on these days. Slots that are already booked stay unavailable automatically."
                : "Patients can book your open slots as soon as an administrator verifies your profile."}
            </p>
          </div>
        </div>
      </div>

      <form id="availability-form" onSubmit={handleSubmit} noValidate>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {/* ---------- Clinic days ---------- */}
          <section className="card p-5 animate-fade-up sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
                  <CalendarDays className="h-5 w-5 text-brand" />
                  Clinic days
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Select every day of the week when you see patients.
                </p>
              </div>
              <span className="badge badge-gold shrink-0">
                {orderedDays.length} of 7
              </span>
            </div>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {DAYS.map((day) => {
                const active = days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    aria-pressed={active}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition-all duration-200 ${
                      active
                        ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                        : "border-border bg-surface text-text-soft hover:-translate-y-0.5 hover:border-brand hover:bg-surface-2"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`grid h-5 w-5 place-items-center rounded-full border-2 ${
                          active ? "border-[#1f1707]/60 bg-[#1f1707] text-[#fdcb23]" : "border-border-strong text-transparent"
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3.5} />
                      </span>
                      {day}
                    </span>
                    <span className={`text-[11px] font-semibold ${active ? "text-[#1f1707]/70" : "text-muted"}`}>
                      {active ? "Open" : "Closed"}
                    </span>
                  </button>
                );
              })}
            </div>

            {errors.days && (
              <p className="field-error" role="alert">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.days}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
              <button type="button" onClick={selectWeekdays} className="btn btn-soft btn-sm">
                Monday – Friday
              </button>
              <button
                type="button"
                onClick={() => {
                  setDays([]);
                  setErrors((previous) => ({ ...previous, days: "" }));
                }}
                className="btn btn-ghost btn-sm"
              >
                Clear days
              </button>
            </div>
          </section>

          {/* ---------- Time slots ---------- */}
          <section className="card p-5 animate-fade-up delay-1 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
                  <Clock className="h-5 w-5 text-brand" />
                  Time slots
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  The appointment start times offered on each clinic day.
                </p>
              </div>
              <span className="badge badge-gold shrink-0">
                {slots.length} {slots.length === 1 ? "slot" : "slots"}
              </span>
            </div>

            {/* Selected slots */}
            <div className="mt-6">
              <p className="label">Your selected slots</p>
              {slots.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface-2/40 p-4 text-center text-sm text-muted">
                  No slots selected yet. Pick a few below.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {slots.map((slot) => (
                    <span
                      key={slot}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-brand/35 bg-brand/10 py-1.5 pl-3 pr-1.5 text-xs font-bold text-brand-strong"
                    >
                      {formatTime(slot)}
                      <button
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        aria-label={`Remove ${formatTime(slot)}`}
                        className="grid h-5 w-5 cursor-pointer place-items-center rounded-full text-brand-strong/70 transition-colors hover:bg-brand/20 hover:text-text"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {errors.slots && (
                <p className="field-error" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.slots}
                </p>
              )}
            </div>

            {/* Common presets */}
            <div className="mt-6 border-t border-border pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="label !mb-0">Common clinic slots</p>
                <div className="flex gap-1">
                  <button type="button" onClick={selectAllPresets} className="btn btn-ghost btn-sm !px-2.5">
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSlots([]);
                      setErrors((previous) => ({ ...previous, slots: "" }));
                    }}
                    className="btn btn-ghost btn-sm !px-2.5"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {DEFAULT_SLOTS.map((slot) => {
                  const active = slots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-bold transition-all duration-200 ${
                        active
                          ? "border-transparent gradient-primary text-[#1f1707] shadow-glow"
                          : "border-border bg-surface text-text-soft hover:-translate-y-0.5 hover:border-brand hover:text-brand-strong"
                      }`}
                    >
                      {formatTime(slot)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom slot */}
            <div className="mt-6 border-t border-border pt-5">
              <label htmlFor="custom-slot" className="label">
                Add a custom time
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="custom-slot"
                  type="time"
                  step="300"
                  value={customSlot}
                  onChange={(event) => {
                    setCustomSlot(event.target.value);
                    if (errors.custom) setErrors((previous) => ({ ...previous, custom: "" }));
                  }}
                  className="input sm:flex-1"
                />
                <button type="button" onClick={addCustomSlot} className="btn btn-outline sm:shrink-0">
                  <Plus className="h-4 w-4" />
                  Add slot
                </button>
              </div>
              {errors.custom ? (
                <p className="field-error" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.custom}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-muted">
                  Use 5-minute steps, for example 1:30 PM or 5:15 PM.
                </p>
              )}
            </div>
          </section>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* ---------- Bottom action bar ---------- */}
        <div className="mt-6 flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted sm:max-w-xl">
            <span className="font-bold text-text">Good to know:</span> existing appointments are
            never changed when you edit your schedule. A booked slot simply stops accepting new
            bookings while the visit is active.
          </p>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={resetChanges}
              disabled={!dirty || saving}
              className="btn btn-ghost"
            >
              <RefreshCw className="h-4 w-4" />
              Reset
            </button>
            <button type="submit" disabled={saving || !dirty} className="btn btn-primary btn-lg">
              {saving ? (
                <>
                  <Spinner className="h-4 w-4" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save availability
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
