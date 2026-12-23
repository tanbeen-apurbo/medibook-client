"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  Users,
  UserX,
} from "lucide-react";
import {
  Avatar,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Spinner,
  StatusBadge,
} from "@/components/ui/Primitives";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { FilterChip, PageHeader } from "@/components/dashboard/Widgets";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch, buildQuery } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { formatDateTime } from "@/lib/format";

const ROLE_TABS = [
  { value: "all", label: "All roles" },
  { value: "patient", label: "Patients" },
  { value: "doctor", label: "Doctors" },
  { value: "admin", label: "Admins" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "Any status" },
  { value: "active", label: "Active only" },
  { value: "blocked", label: "Blocked only" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest members" },
  { value: "oldest", label: "Oldest members" },
  { value: "name", label: "Name (A–Z)" },
];

// The three roles an admin can assign, with a plain-English explanation
// of what each one can do.
const ROLE_CHOICES = [
  {
    value: "patient",
    label: "Patient",
    description: "Can browse doctors, book appointments, pay online and leave reviews.",
  },
  {
    value: "doctor",
    label: "Doctor",
    description:
      "Gets a doctor workspace and a draft profile. Patients can book them once an admin verifies the profile.",
  },
  {
    value: "admin",
    label: "Admin",
    description:
      "Full platform access: manages users, verifies doctors, oversees appointments and issues refunds.",
  },
];

const PAGE_SIZE = 10;

const ROLE_BADGE = {
  admin: "badge-gold",
  doctor: "badge-completed",
  patient: "badge-cancelled",
};

function RoleBadge({ role }) {
  return (
    <span className={`badge capitalize ${ROLE_BADGE[role] || "badge-cancelled"}`}>
      {role}
    </span>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useDashboard();
  const { toast } = useToast();

  // ---------- Filters ----------
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Debounce the search box.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useMemo(
    () => buildQuery({ role, status, sort, search, page, limit: PAGE_SIZE }),
    [role, status, sort, search, page],
  );

  const { data, loading, error, reload } = useApiData(
    () => apiFetch(`/api/admin/users${query}`),
    [query],
  );

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const activeFilters = role !== "all" || status !== "all" || search !== "" || sort !== "newest";

  const clearFilters = () => {
    setRole("all");
    setStatus("all");
    setSort("newest");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  // ---------- Change role (modal) ----------
  const [roleTarget, setRoleTarget] = useState(null);
  const [nextRole, setNextRole] = useState("");
  const [roleBusy, setRoleBusy] = useState(false);
  const [roleError, setRoleError] = useState("");

  const openRoleModal = (target) => {
    setRoleTarget(target);
    setNextRole(target.role);
    setRoleError("");
  };

  const saveRole = async () => {
    if (!roleTarget || roleBusy) return;
    if (nextRole === roleTarget.role) {
      setRoleTarget(null);
      return;
    }

    setRoleBusy(true);
    setRoleError("");

    try {
      const result = await apiFetch(`/api/admin/users/${roleTarget._id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      toast(result?.message || "Role updated.", "success");
      setRoleTarget(null);
      reload({ silent: true });
    } catch (err) {
      setRoleError(err?.message || "Could not change the role.");
    } finally {
      setRoleBusy(false);
    }
  };

  // ---------- Block / unblock (confirm dialog) ----------
  const [statusTarget, setStatusTarget] = useState(null); // { user, action: "block" | "unblock" }
  const [statusBusy, setStatusBusy] = useState(false);

  const runStatusChange = async () => {
    if (!statusTarget || statusBusy) return;
    setStatusBusy(true);

    const { user: target, action } = statusTarget;
    const nextStatus = action === "block" ? "blocked" : "active";

    try {
      const result = await apiFetch(`/api/admin/users/${target._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast(result?.message || "User updated.", "success");
      setStatusTarget(null);
      reload({ silent: true });
    } catch (err) {
      toast(err?.message || "Could not update the user.", "error");
    } finally {
      setStatusBusy(false);
    }
  };

  const changeRole = (value) => {
    setRole(value);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const roleChanged = roleTarget && nextRole && nextRole !== roleTarget.role;

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Users"
        description="Every person with a MediBook account. Search, change roles and block or unblock accounts."
        actions={
          <button
            type="button"
            onClick={() => reload()}
            className="icon-btn"
            aria-label="Refresh users"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading && data ? "animate-spin" : ""}`} />
          </button>
        }
      />

      {/* ---------- Toolbar ---------- */}
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name or email"
              aria-label="Search users"
              className="input pl-11"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by account status"
              className="select !w-auto min-w-[150px] !rounded-full !py-2.5 !text-xs !font-semibold"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              aria-label="Sort users"
              className="select !w-auto min-w-[165px] !rounded-full !py-2.5 !text-xs !font-semibold"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
          {ROLE_TABS.map((tab) => (
            <FilterChip key={tab.value} active={role === tab.value} onClick={() => changeRole(tab.value)}>
              {tab.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mt-5">
        {loading && !data ? (
          <div className="card divide-y divide-border overflow-hidden">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 p-4 sm:p-5">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
                <Skeleton className="hidden h-7 w-20 rounded-full sm:block" />
              </div>
            ))}
          </div>
        ) : error && !data ? (
          <ErrorState
            title="We could not load users"
            message={error}
            onRetry={() => reload()}
          />
        ) : (
          <>
            {error && data && (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </span>
                <button type="button" onClick={() => reload()} className="btn btn-outline btn-sm">
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && (
              <p className="mb-4 text-sm text-muted">
                Showing{" "}
                <span className="font-bold text-text">
                  {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, total)}
                </span>{" "}
                of <span className="font-bold text-text">{total}</span>{" "}
                {total === 1 ? "user" : "users"}
              </p>
            )}

            {items.length === 0 && !loading ? (
              <EmptyState
                icon={Users}
                title="No users found"
                description={
                  activeFilters
                    ? "Nobody matches these filters. Try a different role, status or search."
                    : "New MediBook members will appear here as soon as they sign up."
                }
                action={
                  activeFilters ? (
                    <button type="button" onClick={clearFilters} className="btn btn-outline">
                      Clear filters
                    </button>
                  ) : null
                }
              />
            ) : (
              <div className="card divide-y divide-border overflow-hidden">
                {items.map((member) => {
                  const id = String(member._id);
                  const isSelf = member._id === currentUser?._id;
                  const isBlocked = member.status === "blocked";

                  return (
                    <div
                      key={id}
                      className={`flex flex-col gap-4 p-4 transition-colors duration-200 sm:p-5 lg:flex-row lg:items-center lg:justify-between ${
                        isBlocked ? "bg-rose-500/[0.03]" : ""
                      }`}
                    >
                      {/* Identity */}
                      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                        <Avatar
                          name={member.name}
                          image={member.image}
                          size="md"
                          className={isBlocked ? "opacity-60 grayscale" : ""}
                        />
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-text">
                            <span className="truncate">{member.name}</span>
                            {isSelf && (
                              <span className="badge badge-gold !px-2 !py-0.5 !text-[10px]">
                                You
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted">{member.email}</p>
                          <p className="mt-1 text-[11px] text-muted">
                            Joined {formatDateTime(member.createdAt)}
                          </p>
                        </div>
                      </div>

                      {/* Badges + actions */}
                      <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                        <div className="flex items-center gap-2">
                          <RoleBadge role={member.role} />
                          <StatusBadge status={member.status} />
                        </div>

                        <span className="hidden h-5 w-px bg-border lg:block" />

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openRoleModal(member)}
                            disabled={isSelf}
                            title={isSelf ? "You cannot change your own role." : "Change role"}
                            className="btn btn-outline btn-sm disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <UserCog className="h-3.5 w-3.5" />
                            Change role
                          </button>

                          {isBlocked ? (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusTarget({ user: member, action: "unblock" })
                              }
                              disabled={isSelf}
                              title={isSelf ? "You cannot unblock yourself." : "Unblock user"}
                              className="btn btn-soft btn-sm disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Unblock
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setStatusTarget({ user: member, action: "block" })}
                              disabled={isSelf}
                              title={isSelf ? "You cannot block your own account." : "Block user"}
                              className="btn btn-outline btn-sm !text-rose-600 hover:!border-rose-500/50 hover:!bg-rose-500/10 hover:!text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:!text-rose-400 dark:hover:!text-rose-300"
                            >
                              {isBlocked ? (
                                <Ban className="h-3.5 w-3.5" />
                              ) : (
                                <UserX className="h-3.5 w-3.5" />
                              )}
                              Block
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
            )}
          </>
        )}
      </div>

      {/* ---------- Change role modal ---------- */}
      <Modal
        open={Boolean(roleTarget)}
        onClose={roleBusy ? () => {} : () => setRoleTarget(null)}
        title="Change role"
        description={
          roleTarget
            ? `Choose what ${roleTarget.name} can do on MediBook. The change takes effect immediately.`
            : ""
        }
        footer={
          <>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setRoleTarget(null)}
              disabled={roleBusy}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveRole}
              disabled={roleBusy || !roleChanged}
              className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {roleBusy && <Spinner className="h-4 w-4" />}
              {roleChanged ? `Change to ${nextRole}` : "Pick a new role"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {roleError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{roleError}</span>
            </div>
          )}

          <div className="space-y-2.5" role="radiogroup" aria-label="Role">
            {ROLE_CHOICES.map((choice) => {
              const selected = nextRole === choice.value;
              const isCurrent = roleTarget?.role === choice.value;

              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setNextRole(choice.value)}
                  disabled={roleBusy}
                  className={`flex w-full cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 ${
                    selected
                      ? "border-brand bg-brand/5 shadow-[0_0_0_3px_rgba(236,166,17,.12)]"
                      : "border-border bg-surface hover:border-brand/60"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                      selected ? "border-brand" : "border-border-strong"
                    }`}
                  >
                    {selected && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold capitalize text-text">
                        {choice.label}
                      </span>
                      {isCurrent && (
                        <span className="badge badge-cancelled !px-2 !py-0.5 !text-[10px]">
                          Current role
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">
                      {choice.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {roleChanged && nextRole === "patient" && (
            <p className="rounded-2xl border border-border bg-surface-2/60 px-4 py-3 text-xs leading-relaxed text-text-soft">
              This member will lose access to the doctor or admin workspace. If they are a doctor,
              their public profile will be hidden from patients.
            </p>
          )}
          {roleChanged && nextRole === "doctor" && (
            <p className="rounded-2xl border border-border bg-surface-2/60 px-4 py-3 text-xs leading-relaxed text-text-soft">
              A draft doctor profile will be created if they don&apos;t have one yet. They will
              need to complete it and be verified by an admin before patients can book them.
            </p>
          )}
          {roleChanged && nextRole === "admin" && (
            <p className="rounded-2xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
              Admins can manage every user, doctor, appointment and payment. Only grant this role
              to people you trust.
            </p>
          )}
        </div>
      </Modal>

      {/* ---------- Block / unblock confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => {
          if (!statusBusy) setStatusTarget(null);
        }}
        onConfirm={runStatusChange}
        loading={statusBusy}
        title={
          statusTarget?.action === "block"
            ? `Block ${statusTarget?.user?.name}?`
            : `Unblock ${statusTarget?.user?.name}?`
        }
        message={
          statusTarget?.action === "block"
            ? "They will be signed out immediately and cannot sign in or use MediBook until you unblock them. If they are a doctor, their profile is hidden from patients."
            : "They will be able to sign in and use MediBook again right away. A doctor profile stays hidden until an admin verifies it again."
        }
        confirmLabel={statusTarget?.action === "block" ? "Block user" : "Unblock user"}
        cancelLabel="Cancel"
        danger={statusTarget?.action === "block"}
      />
    </div>
  );
}
