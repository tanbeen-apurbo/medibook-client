import Link from "next/link";
import { ArrowUpRight, BadgeCheck, BriefcaseMedical, MapPin } from "lucide-react";
import { Avatar, StarRating } from "@/components/ui/Primitives";
import { formatCurrency } from "@/lib/format";

const DAY_SHORT = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

// A single doctor card used on the landing page and the discovery page.
export function DoctorCard({ doctor }) {
  const days = doctor.availableDays || [];

  return (
    <Link
      href={`/doctors/${doctor._id}`}
      className="card card-hover group relative flex h-full flex-col overflow-hidden p-6"
    >
      {/* subtle golden wash that appears on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="flex items-start gap-4">
        <Avatar name={doctor.name} image={doctor.image} size="lg" />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate font-display text-xl font-semibold leading-tight text-text">
                Dr. {doctor.name}
              </h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-brand-strong">
                {doctor.specialization}
                <BadgeCheck className="h-4 w-4 shrink-0" aria-label="Verified doctor" />
              </p>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <BriefcaseMedical className="h-3.5 w-3.5" />
              {doctor.experienceYears} yrs experience
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <StarRating value={doctor.rating} size={14} />
            <span className="text-xs font-bold text-text">
              {doctor.rating ? Number(doctor.rating).toFixed(1) : "New"}
            </span>
            <span className="text-xs text-muted">
              ({doctor.reviewCount || 0} {doctor.reviewCount === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-sm text-muted">
        <MapPin className="h-4 w-4 shrink-0 text-brand" />
        <span className="truncate">{doctor.hospital}</span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
        {doctor.bio || "Experienced specialist providing compassionate, evidence-based care."}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {days.slice(0, 4).map((day) => (
          <span
            key={day}
            className="rounded-full border border-border bg-surface-2/70 px-2.5 py-1 text-[11px] font-semibold text-text-soft"
          >
            {DAY_SHORT[day] || day}
          </span>
        ))}
        {days.length > 4 && (
          <span className="rounded-full border border-border bg-surface-2/70 px-2.5 py-1 text-[11px] font-semibold text-muted">
            +{days.length - 4}
          </span>
        )}
      </div>

      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Consultation
            </p>
            <p className="font-display text-2xl font-semibold leading-tight text-text">
              {formatCurrency(doctor.consultationFee)}
            </p>
          </div>

          <span className="btn btn-primary btn-sm pointer-events-none">
            Book visit
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
