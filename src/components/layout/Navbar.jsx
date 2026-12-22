"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Avatar } from "@/components/ui/Primitives";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find a Doctor", href: "/doctors" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "FAQs", href: "/#faq" },
];

const ROLE_LABEL = {
  patient: "Patient",
  doctor: "Doctor",
  admin: "Administrator",
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appUser, setAppUser] = useState(null);

  const menuRef = useRef(null);

  // Add a border + stronger blur once the user scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus when the route changes.
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Fetch the app user (role lives in MongoDB, not in the Better Auth session).
  const sessionUserId = session?.user?.id;

  useEffect(() => {
    if (!sessionUserId) {
      setAppUser(null);
      return undefined;
    }

    let cancelled = false;

    apiFetch("/api/users/me")
      .then((data) => {
        if (!cancelled) setAppUser(data.user);
      })
      .catch(() => {
        if (!cancelled) setAppUser(null);
      });

    return () => {
      cancelled = true;
    };
  }, [sessionUserId]);

  // Close the user dropdown when clicking outside it.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  const handleSignOut = async () => {
    await signOut();
    setAppUser(null);
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]) && href !== "/#how-it-works" && href !== "/#faq";

  const nextParam = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled ? "glass-nav border-b border-border shadow-[0_10px_30px_-24px_rgba(60,40,0,.45)]" : "bg-transparent"
      }`}
    >
      <div className="container-page flex h-[74px] items-center justify-between gap-3">
        <Logo />

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-surface-2 text-brand-strong"
                  : "text-text-soft hover:bg-surface-2/60 hover:text-text"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          {isPending ? (
            <span className="skeleton hidden h-10 w-28 rounded-full sm:block" />
          ) : session?.user ? (
            <div className="relative hidden sm:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface/80 py-1.5 pl-1.5 pr-3 transition-all hover:border-brand hover:shadow-card"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <Avatar
                  name={appUser?.name || session.user.name}
                  image={appUser?.image || session.user.image}
                  size="sm"
                  className="!h-8 !w-8 !rounded-full"
                />
                <span className="max-w-[110px] truncate text-sm font-semibold text-text">
                  {session.user.name?.split(" ")[0] || "Account"}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-muted transition-transform ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+10px)] w-64 animate-scale-in overflow-hidden rounded-3xl border border-border bg-surface p-2 shadow-lift"
                >
                  <div className="px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-text">
                      {appUser?.name || session.user.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {session.user.email}
                    </p>
                    <span className="badge badge-gold mt-2">
                      {ROLE_LABEL[appUser?.role] || "Member"}
                    </span>
                  </div>
                  <div className="my-1 h-px bg-border" />
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to dashboard
                  </Link>
                  <Link
                    href={`/dashboard/${appUser?.role || "patient"}/appointments`}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Appointments
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href={`/login${nextParam}`} className="btn btn-ghost">
                Sign in
              </Link>
              <Link href="/register" className="btn btn-primary">
                Get started
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            className="icon-btn lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-border bg-surface/95 backdrop-blur-xl lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-text-soft transition-colors hover:bg-surface-2 hover:text-text"
              >
                {link.label}
              </Link>
            ))}

            <div className="my-3 h-px bg-border" />

            {session?.user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
                  <Avatar
                    name={appUser?.name || session.user.name}
                    image={appUser?.image || session.user.image}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">
                      {appUser?.name || session.user.name}
                    </p>
                    <p className="truncate text-xs text-muted">{session.user.email}</p>
                  </div>
                </div>
                <Link href="/dashboard" className="btn btn-primary w-full">
                  <LayoutDashboard className="h-4 w-4" />
                  Go to dashboard
                </Link>
                <button type="button" onClick={handleSignOut} className="btn btn-outline w-full">
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href={`/login${nextParam}`} className="btn btn-outline w-full">
                  Sign in
                </Link>
                <Link href="/register" className="btn btn-primary w-full">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
