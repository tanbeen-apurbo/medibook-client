"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  CalendarCheck,
  CalendarDays,
  CheckCheck,
  Clock,
  CreditCard,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  ReceiptText,
  ShieldCheck,
  Star,
  Stethoscope,
  UserCog,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Avatar, Spinner } from "@/components/ui/Primitives";
import { signOut } from "@/lib/auth-client";
import { apiFetch, ApiError } from "@/lib/api";

// ============================================================
// Dashboard context
// The layout fetches the signed-in user once and shares it with
// every dashboard page through this context.
// ============================================================

const DashboardContext = createContext(null);

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used inside DashboardShell");
  }
  return context;
}

// ============================================================
// Role navigation
// Each role gets its own calm, focused set of pages.
// ============================================================

export const NAV_BY_ROLE = {
  patient: [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "Appointments", href: "/dashboard/patient/appointments", icon: CalendarCheck },
    { label: "Payments", href: "/dashboard/patient/payments", icon: CreditCard },
    { label: "My reviews", href: "/dashboard/patient/reviews", icon: MessageSquareQuote },
  ],
  doctor: [
    { label: "Overview", href: "/dashboard/doctor", icon: LayoutDashboard },
    { label: "Appointments", href: "/dashboard/doctor/appointments", icon: CalendarCheck },
    { label: "Availability", href: "/dashboard/doctor/availability", icon: Clock },
    { label: "My profile", href: "/dashboard/doctor/profile", icon: Stethoscope },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Doctors", href: "/dashboard/admin/doctors", icon: ShieldCheck },
    { label: "Appointments", href: "/dashboard/admin/appointments", icon: CalendarDays },
    { label: "Payments", href: "/dashboard/admin/payments", icon: ReceiptText },
  ],
};

export const ROLE_META = {
  patient: { label: "Patient", workspace: "Patient workspace", icon: UserRound },
  doctor: { label: "Doctor", workspace: "Doctor workspace", icon: Stethoscope },
  admin: { label: "Administrator", workspace: "Admin workspace", icon: UserCog },
};

const ROLE_HOME = {
  patient: "/dashboard/patient",
  doctor: "/dashboard/doctor",
  admin: "/dashboard/admin",
};

function timeAgo(value) {
  if (!value) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const NOTIFICATION_ICON = {
  appointment: CalendarCheck,
  payment: CreditCard,
  review: Star,
  info: Bell,
  account: ShieldCheck,
};

// ============================================================
// Sidebar (shared by desktop and the mobile drawer)
// ============================================================

function SidebarContent({ user, pathname, onSignOut, signingOut, onNavigate }) {
  const navItems = NAV_BY_ROLE[user.role] || [];
  const meta = ROLE_META[user.role] || ROLE_META.patient;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[74px] shrink-0 items-center justify-between px-6">
        <Logo />
        <button
          type="button"
          onClick={onNavigate}
          className="icon-btn h-9 w-9 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Who is signed in */}
      <div className="mx-4 mt-2 rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/10 via-surface-2/60 to-transparent p-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} image={user.image} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-text">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>
        <span className="badge badge-gold mt-3">
          <meta.icon className="h-3 w-3" />
          {meta.label}
        </span>
      </div>

      <nav className="mt-7 flex-1 space-y-1 overflow-y-auto px-4 pb-4" aria-label="Dashboard">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
          {meta.workspace}
        </p>
        {navItems.map((item) => {
          const isOverview = item.href === ROLE_HOME[user.role];
          const active = isOverview
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 ${
                active
                  ? "bg-surface text-text shadow-card ring-1 ring-brand/25"
                  : "text-text-soft hover:bg-surface-2/70 hover:text-text"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full gradient-primary"
                />
              )}
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${
                  active
                    ? "gradient-primary text-[#1f1707] shadow-glow"
                    : "bg-surface-2 text-muted group-hover:text-brand-strong"
                }`}
              >
                <item.icon className="h-4 w-4" />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-border px-4 py-4">
        {user.role !== "patient" && (
          <Link
            href="/doctors"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text"
          >
            <Stethoscope className="h-4 w-4 text-muted" />
            Browse doctors
          </Link>
        )}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text"
        >
          <Globe className="h-4 w-4 text-muted" />
          Back to website
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-500/10 disabled:opacity-60 dark:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// NotificationBell — in-app notifications dropdown
// ============================================================

function NotificationBell() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);
  const panelRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await apiFetch("/api/notifications");
      setItems(data.items || []);
      setUnread(data.unread || 0);
    } catch {
      // A failed notification fetch should never interrupt the page.
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Close the panel when switching pages.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const toggleOpen = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      await loadNotifications();
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    setMarking(true);
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setItems((previous) => previous.map((item) => ({ ...item, read: true })));
      setUnread(0);
    } catch {
      // Ignore — the user can simply try again.
    } finally {
      setMarking(false);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={toggleOpen}
        className="icon-btn relative"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell className="h-4.5 w-4.5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-surface">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(90vw,360px)] animate-scale-in overflow-hidden rounded-3xl border border-border bg-surface shadow-lift">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5">
            <p className="text-sm font-bold text-text">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                disabled={marking}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand-strong transition-colors hover:text-brand disabled:opacity-60"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {marking ? "Marking…" : "Mark all read"}
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto">
            {loading && items.length === 0 ? (
              <div className="flex justify-center py-10">
                <Spinner className="h-5 w-5 text-brand" />
              </div>
            ) : items.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Bell className="mx-auto h-6 w-6 text-muted" />
                <p className="mt-2 text-sm text-muted">You are all caught up.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {items.slice(0, 8).map((item) => {
                  const Icon = NOTIFICATION_ICON[item.type] || Bell;
                  const content = (
                    <div className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2/60">
                      <span
                        className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                          item.read
                            ? "bg-surface-2 text-muted"
                            : "bg-brand/15 text-brand-strong"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-snug text-text">
                          {item.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                          {timeAgo(item.createdAt)}
                        </p>
                      </div>
                      {!item.read && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                      )}
                    </div>
                  );

                  return (
                    <li key={String(item._id)}>
                      {item.link ? (
                        <Link href={item.link} onClick={() => setOpen(false)}>
                          {content}
                        </Link>
                      ) : (
                        content
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// DashboardShell — wraps every dashboard page
// ============================================================

export function DashboardShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const [user, setUser] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Load the signed-in user. Blocked accounts are signed out at once.
  const loadMe = useCallback(async () => {
    try {
      const data = await apiFetch("/api/users/me");

      if (data.user?.status === "blocked") {
        await signOut().catch(() => {});
        router.replace("/blocked");
        return null;
      }

      setUser(data.user);
      setDoctorProfile(data.doctorProfile || null);
      setLoadError("");
      return data.user;
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        await signOut().catch(() => {});
        router.replace("/blocked");
        return null;
      }
      if (error instanceof ApiError && error.status === 401) {
        const next = encodeURIComponent(pathRef.current || "/dashboard");
        router.replace(`/login?next=${next}`);
        return null;
      }
      setLoadError(error?.message || "Could not load your account.");
      return null;
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    (async () => {
      await loadMe();
      if (active) setChecking(false);
    })();
    return () => {
      active = false;
    };
  }, [loadMe]);

  // Decide whether this URL belongs to the user's role.
  const roleFromPath = pathname.match(/^\/dashboard\/(patient|doctor|admin)(?:\/|$)/)?.[1] || null;
  const isDashboardRoot = pathname === "/dashboard";
  const wrongRole = Boolean(user && roleFromPath && roleFromPath !== user.role);
  const needsRootRedirect = Boolean(user && isDashboardRoot);

  useEffect(() => {
    if (!user) return;
    if (wrongRole) {
      router.replace(ROLE_HOME[user.role] || "/dashboard/patient");
    } else if (needsRootRedirect) {
      router.replace(ROLE_HOME[user.role] || "/dashboard/patient");
    }
  }, [user, wrongRole, needsRootRedirect, router]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const contextValue = useMemo(
    () => ({ user, doctorProfile, refreshUser: loadMe, setDoctorProfile }),
    [user, doctorProfile, loadMe],
  );

  // ---------- Loading state ----------
  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-brand" />
          <p className="text-sm font-medium text-muted">Opening your dashboard…</p>
        </div>
      </div>
    );
  }

  // ---------- Error state ----------
  if (loadError && !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg px-5">
        <div className="card max-w-md p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-text">
            We could not open your dashboard
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{loadError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                setChecking(true);
                setLoadError("");
                await loadMe();
                setChecking(false);
              }}
            >
              Try again
            </button>
            <Link href="/" className="btn btn-outline">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // ---------- Redirecting to the correct role home ----------
  if (wrongRole || needsRootRedirect) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-brand" />
          <p className="text-sm font-medium text-muted">Taking you to your workspace…</p>
        </div>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[user.role] || [];
  const isOverview = pathname === ROLE_HOME[user.role];
  const activeItem = navItems.find((item) =>
    item.href === ROLE_HOME[user.role]
      ? isOverview
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const meta = ROLE_META[user.role] || ROLE_META.patient;

  return (
    <DashboardContext.Provider value={contextValue}>
      <div className="min-h-screen bg-bg">
        {/* soft golden page wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-72 bg-gradient-to-b from-brand/10 via-transparent to-transparent"
        />

        <div className="relative lg:flex">
          {/* Desktop sidebar */}
          <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 border-r border-border bg-surface/70 backdrop-blur-xl lg:block">
            <SidebarContent
              user={user}
              pathname={pathname}
              onSignOut={handleSignOut}
              signingOut={signingOut}
              onNavigate={() => {}}
            />
          </aside>

          {/* Mobile drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-[100] lg:hidden">
              <button
                type="button"
                aria-label="Close menu"
                className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-sm animate-fade-in"
                onClick={() => setMobileOpen(false)}
              />
              <aside className="relative h-full w-[290px] max-w-[86vw] animate-fade-in border-r border-border bg-surface shadow-lift">
                <SidebarContent
                  user={user}
                  pathname={pathname}
                  onSignOut={handleSignOut}
                  signingOut={signingOut}
                  onNavigate={() => setMobileOpen(false)}
                />
              </aside>
            </div>
          )}

          {/* Main column */}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-40 border-b border-border glass-nav">
              <div className="flex h-[70px] items-center gap-3 px-4 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="icon-btn lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                    {meta.workspace}
                  </p>
                  <p className="truncate font-display text-lg font-semibold leading-tight text-text">
                    {activeItem?.label || meta.label}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <NotificationBell />
                  <ThemeToggle />
                  <Link
                    href={ROLE_HOME[user.role] || "/dashboard"}
                    className="ml-0.5 flex items-center gap-2 rounded-full border border-border bg-surface/80 py-1.5 pl-1.5 pr-3 transition-all hover:border-brand hover:shadow-card"
                    aria-label="Your account"
                  >
                    <Avatar
                      name={user.name}
                      image={user.image}
                      size="sm"
                      className="!h-8 !w-8 !rounded-full"
                    />
                    <span className="hidden max-w-[110px] truncate text-sm font-semibold text-text sm:block">
                      {user.name?.split(" ")[0]}
                    </span>
                  </Link>
                </div>
              </div>
            </header>

            <main className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
              <div key={pathname} className="mx-auto w-full max-w-[1320px] animate-fade-up">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
