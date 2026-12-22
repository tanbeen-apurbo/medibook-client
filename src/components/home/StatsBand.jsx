"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, HeartPulse, ShieldCheck, Star, Users } from "lucide-react";
import { API_URL } from "@/lib/api";

const STAT_META = [
  { key: "doctors", label: "Verified specialists", icon: ShieldCheck },
  { key: "patients", label: "Patients registered", icon: Users },
  { key: "appointments", label: "Appointments booked", icon: CalendarCheck },
  { key: "averageRating", label: "Average visit rating", icon: Star, suffix: "/ 5" },
];

export function StatsBand() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  const loadStats = useCallback(async () => {
    setError(false);
    try {
      const response = await fetch(`${API_URL}/api/stats/public`);
      if (!response.ok) throw new Error("failed");
      const data = await response.json();
      setStats(data);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <section className="container-page relative z-10 -mt-2 sm:-mt-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-surface p-2 shadow-lift">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent"
        />

        <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {STAT_META.map((item) => {
            const Icon = item.icon;
            const value = stats?.[item.key];

            return (
              <div
                key={item.key}
                className="flex items-center gap-4 px-6 py-6 sm:px-7"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
                  <Icon className="h-5 w-5" />
                </span>

                <div className="min-w-0">
                  {stats ? (
                    <p className="font-display text-3xl font-semibold leading-none text-text">
                      {item.key === "averageRating"
                        ? Number(value || 0).toFixed(1)
                        : Number(value || 0).toLocaleString()}
                      {item.suffix && (
                        <span className="ml-1 text-sm font-medium text-muted">
                          {item.suffix}
                        </span>
                      )}
                    </p>
                  ) : (
                    <div className="skeleton h-8 w-16" />
                  )}
                  <p className="mt-1.5 text-xs font-medium text-muted">
                    {error ? (
                      <button
                        type="button"
                        onClick={loadStats}
                        className="cursor-pointer text-rose-600 underline underline-offset-2 dark:text-rose-400"
                      >
                        Retry stats
                      </button>
                    ) : (
                      item.label
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <HeartPulse className="h-3.5 w-3.5 text-brand" />
        Live numbers, calculated directly from the MediBook database.
      </p>
    </section>
  );
}
