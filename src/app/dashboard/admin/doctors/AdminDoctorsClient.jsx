"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  RefreshCw,
  Search,
  Star,
  Stethoscope,
  Trash2,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  Avatar,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Spinner,
  StarRating,
  StatusBadge,
} from "@/components/ui/Primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { FilterChip, PageHeader } from "@/components/dashboard/Widgets";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch, buildQuery } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { formatCurrency } from "@/lib/format";
import { VERIFICATION_LABELS } from "@/lib/validation";

const STATUS_TABS = ["all", "pending", "verified", "rejected", "suspended"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest profiles" },
  { value: "rating", label: "Highest rated" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
];

const TAB_LABELS = {
  all: "All",
  pending: "Pending review",
  verified: VERIFICATION_LABELS.verified,
  rejected: "Rejected",
  suspended: VERIFICATION_LABELS.suspended,
};

const PAGE_SIZE = 10;

// The four things a doctor profile needs before it can be verified.
// (Mirrors the rule in the backend PATCH /api/admin/doctors/:id/verify.)
function getMissingFields(doctor) {
  const missing = [];
  if (!doctor.specialization) missing.push("specialty");
  if (!doctor.hospital) missing.push("clinic");
  if (!doctor.availableDays?.length) missing.push("clinic days");
  if (!doctor.availableSlots?.length) missing.push("time slots");
  return missing;
}

export function AdminDoctorsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  // ---------- Filters ----------
  // The status tab lives in the URL (?status=pending) so links from the
  // admin overview can open the right tab directly.
  const rawStatus = searchParams.get("status") || "all";
  const status = STATUS_TABS.includes(rawStatus) ? rawStatus : "all";

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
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
    () => buildQuery({ status, search, sort, page, limit: PAGE_SIZE }),
    [status, search, sort, page],
  );

  const { data, loading, error, reload } = useApiData(
    () => apiFetch(`/api/admin/doctors${query}`),
    [query],
  );

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const activeFilters = status !== "all" || search !== "" || sort !== "newest";

  const changeStatus = (value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete("status");
    else params.set("status", value);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setSort("newest");
    setPage(1);
    router.replace(pathname, { scroll: false });
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------- Actions ----------
  const [busyKey, setBusyKey] = useState(null); // e.g. "abc123:verified"
  const [confirm, setConfirm] = useState(null); // { type: "reject" | "delete", doctor }
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Verify / reject / move back to review.
  const setVerification = async (doctor, verificationStatus) => {
    const key = `${doctor._id}:${verificationStatus}`;
    if (busyKey) return;
    setBusyKey(key);

    try {
      const result = await apiFetch(`/api/admin/doctors/${doctor._id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ verificationStatus }),
      });
      toast(result?.message || `Doctor marked as ${verificationStatus}.`, "success");
      reload({ silent: true });
    } catch (err) {
      toast(err?.message || "Could not update the verification status.", "error");
      reload({ silent: true });
    } finally {
      setBusyKey(null);
    }
  };

  // Reject / delete (confirmation dialog).
  const runConfirm = async () => {
    if (!confirm || confirmBusy) return;
    setConfirmBusy(true);

    const { type, doctor } = confirm;

    try {
      const result =
        type === "reject"
          ? await apiFetch(`/api/admin/doctors/${doctor._id}/verify`, {
              method: "PATCH",
              body: JSON.stringify({ verificationStatus: "rejected" }),
            })
          : await apiFetch(`/api/admin/doctors/${doctor._id}`, { method: "DELETE" });

      toast(result?.message || "Done.", "success");
      setConfirm(null);
      reload({ silent: true });
    } catch (err) {
      toast(err?.message || "That action could not be completed.", "error");
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Doctors"
        description="Verify doctor profiles so patients can book them, reject incomplete ones, or remove profiles that are no longer needed."
        actions={
          <button
            type="button"
            onClick={() => reload()}
            className="icon-btn"
            aria-label="Refresh doctors"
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
              placeholder="Search name, email, specialty or clinic"
              aria-label="Search doctors"
              className="input pl-11"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
              Sort
            </span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              aria-label="Sort doctors"
              className="select !w-auto min-w-[180px] !rounded-full !py-2.5 !text-xs !font-semibold"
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
          {STATUS_TABS.map((tab) => (
            <FilterChip key={tab} active={status === tab} onClick={() => changeStatus(tab)}>
              {TAB_LABELS[tab]}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mt-5">
        {loading && !data ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card p-5 sm:p-6">
                <div className="flex gap-4">
                  <Skeleton className="h-20 w-20 rounded-3xl" />
                  <div className="flex-1 space-y-2.5">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-16 w-full rounded-2xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error && !data ? (
          <ErrorState
            title="We could not load doctors"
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
                {total === 1 ? "doctor profile" : "doctor profiles"}
              </p>
            )}

            {items.length === 0 && !loading ? (
              <EmptyState
                icon={Stethoscope}
                title="No doctor profiles found"
                description={
                  status === "pending" && !search
                    ? "Nothing is waiting for review right now. You are all caught up."
                    : activeFilters
                      ? "Nothing matches these filters. Try another tab or clear your search."
                      : "Doctor profiles will appear here when members set themselves up as doctors."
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
              <div className="space-y-4">
                {items.map((doctor) => {
                  const id = String(doctor._id);
                  const verification = doctor.verificationStatus || "pending";
                  const missing = getMissingFields(doctor);
                  const isComplete = missing.length === 0;
                  const isVerified = verification === "verified";
                  const isPending = verification === "pending";
                  const isRejected = verification === "rejected";
                  const isSuspended = verification === "suspended";

                  const verifying = busyKey === `${id}:verified`;
                  const reopening = busyKey === `${id}:pending`;
                  const anyBusy = Boolean(busyKey);

                  return (
                    <article
                      key={id}
                      className="card p-5 transition-all duration-300 hover:border-border-strong hover:shadow-lift sm:p-6"
                    >
                      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                        {/* Identity + facts */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-4">
                              <Avatar
                                name={doctor.name}
                                image={doctor.image}
                                size="lg"
                                className={isSuspended ? "opacity-60 grayscale" : ""}
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-display text-xl font-semibold leading-tight text-text">
                                    Dr. {doctor.name}
                                  </h3>
                                  {isVerified && (
                                    <BadgeCheck className="h-5 w-5 shrink-0 text-emerald-500" />
                                  )}
                                </div>
                                <p className="mt-0.5 truncate text-sm text-muted">
                                  {doctor.email}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                  <StatusBadge
                                    status={verification}
                                    label={
                                      verification === "pending"
                                        ? "Pending review"
                                        : undefined
                                    }
                                  />
                                  {doctor.rating > 0 && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-soft">
                                      <StarRating value={doctor.rating} size={13} />
                                      {Number(doctor.rating).toFixed(1)}
                                      <span className="font-normal text-muted">
                                        ({doctor.reviewCount || 0})
                                      </span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Facts */}
                          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <Fact
                              icon={Stethoscope}
                              label="Specialty"
                              value={doctor.specialization || "Not set"}
                              muted={!doctor.specialization}
                            />
                            <Fact
                              icon={MapPin}
                              label="Clinic"
                              value={doctor.hospital || "Not set"}
                              muted={!doctor.hospital}
                            />
                            <Fact
                              icon={Briefcase}
                              label="Experience"
                              value={`${doctor.experienceYears ?? 0} years`}
                            />
                            <Fact
                              icon={Wallet}
                              label="Consultation fee"
                              value={formatCurrency(doctor.consultationFee || 0)}
                            />
                            <Fact
                              icon={CalendarClock}
                              label="Availability"
                              value={
                                doctor.availableDays?.length && doctor.availableSlots?.length
                                  ? `${doctor.availableDays.length} days · ${doctor.availableSlots.length} slots`
                                  : "Not set"
                              }
                              muted={!doctor.availableDays?.length || !doctor.availableSlots?.length}
                            />
                            <Fact
                              icon={Star}
                              label="Reviews"
                              value={`${doctor.reviewCount || 0} ${(doctor.reviewCount || 0) === 1 ? "review" : "reviews"}`}
                            />
                          </dl>

                          {/* Missing details warning */}
                          {!isComplete && (
                            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                Profile incomplete — missing{" "}
                                <span className="font-bold">{missing.join(", ")}</span>. The
                                doctor must finish these details before the profile can be
                                verified.
                              </span>
                            </p>
                          )}

                          {isRejected && (
                            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                This profile was rejected and is hidden from patients. The doctor
                                can update it and ask for another review.
                              </span>
                            </p>
                          )}

                          {isSuspended && (
                            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-border bg-surface-2/60 px-3.5 py-2.5 text-xs leading-relaxed text-text-soft">
                              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                This profile is suspended and hidden from patients. This usually
                                happens when the account is blocked or the member is no longer a
                                doctor. Move it back to review when that changes.
                              </span>
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2 lg:w-44 lg:shrink-0 lg:flex-col lg:items-stretch">
                          {isVerified && (
                            <Link
                              href={`/doctors/${id}`}
                              className="btn btn-outline btn-sm"
                              target="_blank"
                              rel="noreferrer"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Public profile
                            </Link>
                          )}

                          {(isPending || isRejected) && (
                            <button
                              type="button"
                              onClick={() => setVerification(doctor, "verified")}
                              disabled={anyBusy || !isComplete}
                              title={
                                isComplete
                                  ? "Make this profile visible to patients"
                                  : "The doctor must complete their profile and availability first."
                              }
                              className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {verifying ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              {verifying ? "Verifying…" : "Verify profile"}
                            </button>
                          )}

                          {isSuspended && (
                            <button
                              type="button"
                              onClick={() => setVerification(doctor, "pending")}
                              disabled={anyBusy}
                              className="btn btn-primary btn-sm"
                            >
                              {reopening ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <Clock className="h-3.5 w-3.5" />
                              )}
                              {reopening ? "Moving…" : "Move to review"}
                            </button>
                          )}

                          {(isPending || isVerified) && (
                            <button
                              type="button"
                              onClick={() => setConfirm({ type: "reject", doctor })}
                              disabled={anyBusy}
                              className="btn btn-outline btn-sm !text-rose-600 hover:!border-rose-500/50 hover:!bg-rose-500/10 hover:!text-rose-700 dark:!text-rose-400 dark:hover:!text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          )}

                          {isRejected && (
                            <button
                              type="button"
                              onClick={() => setVerification(doctor, "pending")}
                              disabled={anyBusy}
                              className="btn btn-soft btn-sm"
                            >
                              {reopening ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <Clock className="h-3.5 w-3.5" />
                              )}
                              {reopening ? "Moving…" : "Move to review"}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setConfirm({ type: "delete", doctor })}
                            disabled={anyBusy}
                            className="btn btn-ghost btn-sm !text-rose-600 hover:!bg-rose-500/10 dark:!text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete profile
                          </button>
                        </div>
                      </div>
                    </article>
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

      {/* ---------- Reject / delete confirmation ---------- */}
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => {
          if (!confirmBusy) setConfirm(null);
        }}
        onConfirm={runConfirm}
        loading={confirmBusy}
        title={
          confirm?.type === "reject"
            ? `Reject Dr. ${confirm?.doctor?.name || "this doctor"}?`
            : `Delete Dr. ${confirm?.doctor?.name || "this doctor"}'s profile?`
        }
        message={
          confirm?.type === "reject"
            ? "The profile will be hidden from patients and the doctor will see that it was not approved. They can update it and ask for another review."
            : "This permanently removes the doctor profile and its public page. It is only possible when the doctor has no pending or approved appointments. The user account itself stays."
        }
        confirmLabel={confirm?.type === "reject" ? "Reject profile" : "Delete permanently"}
        cancelLabel={confirm?.type === "reject" ? "Keep it" : "Keep profile"}
        danger
      />
    </div>
  );
}

// A single labelled fact inside a doctor card.
function Fact({ icon: Icon, label, value, muted = false }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface-2/40 px-3.5 py-3">
      <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
        <Icon className="h-3.5 w-3.5 text-brand" />
        {label}
      </dt>
      <dd
        className={`mt-1.5 truncate text-sm font-semibold ${
          muted ? "font-medium italic text-muted" : "text-text"
        }`}
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}
