import Link from "next/link";

// The MediBook mark: a golden tile with a medical cross + pulse line.
export function Logo({ onDark = false, className = "" }) {
  return (
    <Link
      href="/"
      aria-label="MediBook home"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl gradient-primary shadow-glow transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M9.5 3.75h5v5.75h5.75v5h-5.75v5.75h-5v-5.75H3.75v-5H9.5V3.75Z"
            fill="#1f1707"
          />
        </svg>
        <span className="pointer-events-none absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white/40 blur-[6px]" />
      </span>
      <span
        className={`font-display text-[23px] font-semibold leading-none tracking-tight ${
          onDark ? "text-[#fbf4e3]" : "text-text"
        }`}
      >
        Medi<span className={onDark ? "text-gold" : "text-brand-strong"}>Book</span>
      </span>
    </Link>
  );
}
