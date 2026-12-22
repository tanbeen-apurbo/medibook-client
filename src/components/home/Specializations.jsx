import Link from "next/link";
import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Smile,
  Sparkles,
  Stethoscope,
  Venus,
} from "lucide-react";

const SPECIALIZATIONS = [
  { name: "General Physician", icon: Stethoscope },
  { name: "Cardiologist", icon: HeartPulse },
  { name: "Dermatologist", icon: Sparkles },
  { name: "Pediatrician", icon: Baby },
  { name: "Orthopedic Surgeon", icon: Bone },
  { name: "Neurologist", icon: Brain },
  { name: "Gynecologist", icon: Venus },
  { name: "Psychiatrist", icon: Brain },
  { name: "ENT Specialist", icon: Ear },
  { name: "Ophthalmologist", icon: Eye },
  { name: "Dentist", icon: Smile },
  { name: "Endocrinologist", icon: Activity },
];

export function Specializations() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow justify-center">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Care for every chapter
        </span>
        <h2 className="section-title mt-3">
          Browse by <span className="text-gradient italic">specialty</span>
        </h2>
        <p className="section-lead mx-auto">
          From everyday check-ups to specialist care, find the right expertise
          and see who is available this week.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {SPECIALIZATIONS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={`/doctors?specialization=${encodeURIComponent(item.name)}`}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-border bg-surface px-4 py-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-lift"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#FFF4C2] to-[#FFE27A] text-[#5e4100] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 dark:from-[#3b2c0a] dark:to-[#5d450c] dark:text-[#fdcb23]">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold leading-snug text-text">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
