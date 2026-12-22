"use client";

import { useCallback, useEffect, useState } from "react";
import { Quote } from "lucide-react";
import {
  Avatar,
  ErrorState,
  Skeleton,
  StarRating,
} from "@/components/ui/Primitives";
import { API_URL } from "@/lib/api";

export function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/reviews/featured`);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Could not load patient stories.");
      }

      setReviews((data.items || []).slice(0, 3));
    } catch (err) {
      setError(err.message || "Could not load patient stories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  return (
    <section id="stories" className="relative overflow-hidden py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-surface-2/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[720px] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
      />

      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Patient stories
          </span>
          <h2 className="section-title mt-3">
            Care that people <span className="text-gradient italic">talk about</span>
          </h2>
          <p className="section-lead mx-auto">
            Real reviews written by patients after completed appointments.
          </p>
        </div>

        <div className="mt-10">
          {loading && (
            <div className="grid gap-5 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="card space-y-4 p-7">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-3/4" />
                  <div className="flex items-center gap-3 pt-3">
                    <Skeleton className="h-11 w-11 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <ErrorState message={error} onRetry={loadReviews} />
          )}

          {!loading && !error && reviews.length === 0 && (
            <div className="card mx-auto max-w-xl p-10 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
                <Quote className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-text">
                Patient stories are on their way
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Reviews appear here once patients complete their visits. Be the
                first to share your experience.
              </p>
            </div>
          )}

          {!loading && !error && reviews.length > 0 && (
            <div className="grid gap-5 md:grid-cols-3">
              {reviews.map((review, index) => (
                <figure
                  key={review._id}
                  className="card relative flex flex-col p-7 animate-fade-up"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <Quote className="absolute right-6 top-5 h-9 w-9 text-brand/15" />
                  <StarRating value={review.rating} size={16} />
                  <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-text-soft">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                    <Avatar name={review.patientName} image={review.patientImage} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-text">
                        {review.patientName}
                      </p>
                      <p className="truncate text-xs text-muted">
                        Patient of Dr. {review.doctorName}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
