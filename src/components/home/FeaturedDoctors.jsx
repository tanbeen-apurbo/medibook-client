"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import {
  DoctorCardSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/ui/Primitives";
import { API_URL } from "@/lib/api";

export function FeaturedDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/doctors/featured`);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Could not load featured doctors.");
      }

      setDoctors(data.items || []);
    } catch (err) {
      setError(err.message || "Could not load featured doctors.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  return (
    <section className="container-page py-16 sm:py-20">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Meet your specialists
          </span>
          <h2 className="section-title mt-3">
            Featured doctors, <span className="text-gradient italic">trusted</span> by patients
          </h2>
          <p className="section-lead">
            Every profile is verified by our team and rated by patients after a
            completed visit.
          </p>
        </div>

        <Link href="/doctors" className="btn btn-outline shrink-0">
          View all doctors
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10">
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <DoctorCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && error && (
          <ErrorState
            title="Doctors are taking a moment"
            message={error}
            onRetry={loadDoctors}
          />
        )}

        {!loading && !error && doctors.length === 0 && (
          <EmptyState
            icon={Stethoscope}
            title="Specialists are joining soon"
            description="No verified doctors are listed yet. Run the seed script or check back shortly."
            action={
              <Link href="/doctors" className="btn btn-primary btn-sm">
                Browse all doctors
              </Link>
            }
          />
        )}

        {!loading && !error && doctors.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {doctors.map((doctor, index) => (
              <div
                key={doctor._id}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <DoctorCard doctor={doctor} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
