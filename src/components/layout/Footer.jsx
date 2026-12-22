import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Find a doctor", href: "/doctors" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Patient stories", href: "/#stories" },
      { label: "FAQs", href: "/#faq" },
    ],
  },
  {
    title: "For patients",
    links: [
      { label: "Create an account", href: "/register" },
      { label: "Sign in", href: "/login" },
      { label: "My dashboard", href: "/dashboard" },
      { label: "My appointments", href: "/dashboard/patient/appointments" },
    ],
  },
  {
    title: "For doctors",
    links: [
      { label: "Join as a doctor", href: "/register?role=doctor" },
      { label: "Doctor sign in", href: "/login" },
      { label: "Doctor dashboard", href: "/dashboard/doctor" },
    ],
  },
];

// NOTE: The footer is also imported by Client Components (for example the
// booking page and the printable receipt). Client Components render on the
// server once during prerendering too, and Next.js 16 with
// `cacheComponents: true` does not allow reading the current time
// (`new Date()`) at that moment. Instead of hard-coding a year or adding a
// loading state just for a copyright line, the footer shows a timeless text.
export function Footer() {

  return (
    <footer className="relative mt-24 overflow-hidden bg-[#120e07] text-[#f6eedb]">
      {/* soft gold glow in the corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#fdcb23]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#cc8c05]/15 blur-3xl"
      />

      <div className="container-page relative grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo onDark />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#c9bda3]">
            MediBook makes it simple to find the right doctor, book a time that
            fits your life, pay securely and keep every visit in one calm place.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-[#c9bda3]">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#fdcb23]" />
              <a href="mailto:hello@medibook.health" className="transition-colors hover:text-[#fdcb23]">
                hello@medibook.health
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#fdcb23]" />
              <span>+1 (555) 014-2200</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#fdcb23]" />
              <span>24 Wellness Avenue, Suite 300</span>
            </li>
          </ul>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#fdcb23]">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#d8cdb8] transition-colors hover:text-[#fff36a]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-6 text-xs text-[#9e927b] sm:flex-row sm:items-center">
          <p>© MediBook. All rights reserved.</p>
          <p className="max-w-md leading-relaxed">
            MediBook is a demonstration platform. For emergencies, call your
            local emergency number immediately.
          </p>
        </div>
      </div>
    </footer>
  );
}
