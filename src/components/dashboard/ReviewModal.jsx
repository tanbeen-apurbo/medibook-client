"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Spinner } from "@/components/ui/Primitives";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import { validateReview } from "@/lib/validation";

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// One modal used for both writing a new review (pass `appointment`)
// and editing an existing one (pass `review`).
export function ReviewModal({ open, onClose, appointment, review, onSaved }) {
  const { toast } = useToast();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Reset the form every time the modal opens.
  useEffect(() => {
    if (!open) return;
    setRating(review?.rating || 0);
    setComment(review?.comment || "");
    setErrors({});
    setServerError("");
    setSaving(false);
  }, [open, review, appointment]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const values = { rating, comment };
    const validationErrors = validateReview(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);

    try {
      let result;
      if (review) {
        result = await apiFetch(`/api/reviews/${review._id}`, {
          method: "PATCH",
          body: JSON.stringify({ rating, comment: comment.trim() }),
        });
      } else {
        result = await apiFetch("/api/reviews", {
          method: "POST",
          body: JSON.stringify({
            appointmentId: appointment._id,
            rating,
            comment: comment.trim(),
          }),
        });
      }

      toast(result?.message || "Thank you for your review.", "success");
      onSaved?.();
      onClose?.();
    } catch (error) {
      setServerError(error?.message || "Could not save your review. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const doctorName = review?.doctorName || appointment?.doctorName;

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={review ? "Edit your review" : "Share your experience"}
      description={
        doctorName
          ? `Your feedback helps other patients choose with confidence.`
          : undefined
      }
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button
            type="submit"
            form="review-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving && <Spinner className="h-4 w-4" />}
            {review ? "Save changes" : "Publish review"}
          </button>
        </>
      }
    >
      <form id="review-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        {doctorName && (
          <div className="rounded-2xl border border-border bg-surface-2/50 p-4">
            <p className="text-sm font-bold text-text">Dr. {doctorName}</p>
            {appointment && (
              <p className="mt-0.5 text-xs text-muted">
                Visit on {formatDate(appointment.date)} at {formatTime(appointment.time)}
              </p>
            )}
          </div>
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

        <Field
          label="How was your visit?"
          error={errors.rating}
          hint={rating ? `You rated this visit: ${RATING_WORDS[rating]}` : "Tap a star to rate from 1 to 5."}
        >
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => {
              const active = value <= rating;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value === 1 ? "" : "s"} — ${RATING_WORDS[value]}`}
                  onClick={() => {
                    setRating(value);
                    if (errors.rating) setErrors((previous) => ({ ...previous, rating: "" }));
                  }}
                  className={`grid h-11 w-11 cursor-pointer place-items-center rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                    active
                      ? "border-amber-400/60 bg-amber-400/15 text-amber-500"
                      : "border-border bg-surface text-border-strong hover:border-amber-400/50 hover:text-amber-400"
                  }`}
                >
                  <Star className={`h-5 w-5 ${active ? "fill-current" : ""}`} />
                </button>
              );
            })}
            <span className="ml-2 text-sm font-bold text-text">
              {rating ? `${rating}/5` : ""}
            </span>
          </div>
        </Field>

        <Field label="Your review" htmlFor="review-comment" error={errors.comment}>
          <textarea
            id="review-comment"
            rows={4}
            maxLength={1000}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              if (errors.comment) setErrors((previous) => ({ ...previous, comment: "" }));
            }}
            placeholder="What went well? Was the doctor clear and caring? Anything future patients should know?"
            className={`input resize-y leading-relaxed ${errors.comment ? "input-error" : ""}`}
          />
          <p className="mt-1.5 text-right text-[11px] text-muted">{comment.length}/1000</p>
        </Field>
      </form>
    </Modal>
  );
}
