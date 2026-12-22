"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Stethoscope,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import {
  DoctorCardSkeleton,
  EmptyState,
  ErrorState,
  Pagination,
  Spinner,
} from "@/components/ui/Primitives";
import { buildQuery, publicFetch } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import { DAYS, SPECIALIZATIONS } from "@/lib/validation";

const SORT_OPTIONS = [
  { value: "", label: "Top rated" },
  { value: "experience", label: "Most experienced" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "newest", label: "Newest on MediBook" },
];

const FEE_OPTIONS = [
  { value: "", label: "Any fee" },
  { value: "50", label: "Up to $50" },
  { value: "100", label: "Up to $100" },
  { value: "150", label: "Up to $150" },
  { value: "200", label: "Up to $200" },
];

const EXPERIENCE_OPTIONS = [
  { value: "", label: "Any experience" },
  { value: "5", label: "5+ years" },
  { value: "10", label: "10+ years" },
  { value: "15", label: "15+ years" },
  { value: "20", label: "20+ years" },
];

const PAGE_SIZE = 9;

// The sidebar filters. Kept in one component so the desktop sidebar and the
// mobile drawer always show the same controls.
function FilterControls({ values, onChange, onClear, hasFilters }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-text">
          <SlidersHorizontal className="h-4 w-4 text-brand" />
          Refine results
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-strong transition-colors hover:text-brand"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div>
        <label htmlFor="filter-specialization" className="label">
          Specialty
        </label>
        <select
          id="filter-specialization"
          className="select"
          value={values.specialization || ""}
          onChange={(event) => onChange({ specialization: event.target.value })}
        >
          <option value="">All specialties</option>
          {SPECIALIZATIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-day" className="label">
          Available on
        </label>
        <select
          id="filter-day"
          className="select"
          value={values.day || ""}
          onChange={(event) => onChange({ day: event.target.value })}
        >
          <option value="">Any day</option>
          {DAYS.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-fee" className="label">
          Consultation fee
        </label>
        <select
          id="filter-fee"
          className="select"
          value={values.maxFee || ""}
          onChange={(event) => onChange({ maxFee: event.target.value })}
        >
          {FEE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-experience" className="label">
          Experience
        </label>
        <select
          id="filter-experience"
          className="select"
          value={values.minExperience || ""}
          onChange={(event) => onChange({ minExperience: event.target.value })}
        >
          {EXPERIENCE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-brand/20 bg-brand/5 p-4 text-xs leading-relaxed text-text-soft">
        <p className="flex items-center gap-1.5 font-bold text-brand-strong">
          <CalendarDays className="h-3.5 w-3.5" />
          Good to know
        </p>
        <p className="mt-1.5 text-muted">
          Every doctor listed here is verified by our team. Pick a day above to
          see who is in clinic.
        </p>
      </div>
    </div>
  );
}

const FILTER_KEYS = ["search", "specialization", "day", "maxFee", "minExperience"];

export function DoctorsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const params = useMemo(() => Object.fromEntries(new URLSearchParams(qs)), [qs]);

  // Always read the freshest URL inside event handlers/timers.
  const qsRef = useRef(qs);
  qsRef.current = qs;

  const [searchInput, setSearchInput] = useState(params.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsRef = useRef(null);

  // Push a change into the URL. The URL is the single source of truth,
  // which means refresh, back/forward and shared links all keep the filters.
  const updateParams = (patch, { resetPage = true } = {}) => {
    const next = new URLSearchParams(qsRef.current);

    Object.entries(patch).forEach(([key, value]) => {
      if (value === "" || value === undefined || value === null || value === "all") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });

    if (resetPage) next.delete("page");

    const text = next.toString();
    qsRef.current = text;
    router.push(text ? `/doctors?${text}` : "/doctors", { scroll: false });
  };

  // Keep the search box in sync when the URL changes (e.g. Reset button).
  useEffect(() => {
    setSearchInput(params.search || "");
  }, [params.search]);

  // Debounce typing so we do not reload on every keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === (params.search || "")) return undefined;

    const timer = setTimeout(() => {
      updateParams({ search: trimmed });
    }, 450);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const queryForApi = useMemo(
    () =>
      buildQuery({
        search: params.search,
        specialization: params.specialization,
        day: params.day,
        maxFee: params.maxFee,
        minExperience: params.minExperience,
        sort: params.sort,
        page: params.page,
        limit: PAGE_SIZE,
      }),
    [params.search, params.specialization, params.day, params.maxFee, params.minExperience, params.sort, params.page],
  );

  const { data, loading, error, reload } = useApiData(
    () => publicFetch(`/api/doctors${queryForApi}`),
    [queryForApi],
  );

  const page = Number(params.page) || 1;
  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const clearFilters = () => {
    setSearchInput("");
    updateParams({
      search: "",
      specialization: "",
      day: "",
      maxFee: "",
      minExperience: "",
    });
  };

  const removeFilter = (key) => {
    if (key === "search") setSearchInput("");
    updateParams({ [key]: "" });
  };

  const activeChips = [];
  if (params.search) activeChips.push({ key: "search", label: `“${params.search}”` });
  if (params.specialization)
    activeChips.push({ key: "specialization", label: params.specialization });
  if (params.day) activeChips.push({ key: "day", label: `Available ${params.day}` });
  if (params.maxFee) activeChips.push({ key: "maxFee", label: `Up to $${params.maxFee}` });
  if (params.minExperience)
    activeChips.push({ key: "minExperience", label: `${params.minExperience}+ years` });

  const hasFilters = activeChips.length > 0;

  const handlePageChange = (nextPage) => {
    updateParams({ page: nextPage }, { resetPage: false });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <>
      <Navbar />

      <main className="relative overflow-hidden pb-10 pt-10 sm:pt-14">
        {/* Decorative golden wash */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_72%)]" />
          <div className="absolute left-1/2 top-[-180px] h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
        </div>

        <div className="container-page">
          {/* Page heading */}
          <div className="max-w-2xl animate-fade-up">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              Doctor directory
            </span>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-text sm:text-5xl">
              Find the right specialist{" "}
              <span className="text-gradient italic">for you.</span>
            </h1>
            <p className="section-lead">
              Search trusted, verified doctors by specialty, clinic, fee or
              experience — then choose a time that fits your life.
            </p>
          </div>

          {/* Search bar */}
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              updateParams({ search: searchInput.trim() });
            }}
            className="mt-8 flex animate-fade-up flex-col gap-2 rounded-[1.75rem] border border-border bg-surface p-2.5 shadow-card delay-1 sm:flex-row sm:items-center sm:rounded-full sm:p-2"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3 sm:px-4">
              <Search className="h-4 w-4 shrink-0 text-brand" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by doctor name, specialty or hospital"
                aria-label="Search doctors"
                className="w-full bg-transparent py-2.5 text-sm text-text outline-none placeholder:text-muted/80"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    if (params.search) removeFilter("search");
                  }}
                  aria-label="Clear search"
                  className="cursor-pointer rounded-full p-1 text-muted transition-colors hover:bg-surface-2 hover:text-text"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              className="btn btn-outline lg:hidden"
              aria-expanded={filtersOpen}
            >
              <Filter className="h-4 w-4" />
              Filters
              {hasFilters && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-[#1f1707]">
                  {activeChips.length}
                </span>
              )}
            </button>

            <button type="submit" className="btn btn-primary sm:px-7">
              <Search className="h-4 w-4" />
              Search
            </button>
          </form>

          {/* Mobile filters */}
          {filtersOpen && (
            <div className="mt-4 animate-fade-in rounded-3xl border border-border bg-surface p-5 shadow-card lg:hidden">
              <FilterControls
                values={params}
                onChange={(patch) => updateParams(patch)}
                onClear={clearFilters}
                hasFilters={hasFilters}
              />
            </div>
          )}

          <div className="mt-8 grid items-start gap-7 lg:grid-cols-[270px_1fr] lg:gap-8">
            {/* Desktop sidebar */}
            <aside className="card sticky top-24 hidden p-6 lg:block">
              <FilterControls
                values={params}
                onChange={(patch) => updateParams(patch)}
                onClear={clearFilters}
                hasFilters={hasFilters}
              />
            </aside>

            {/* Results */}
            <section ref={resultsRef} aria-label="Doctors" className="min-w-0 scroll-mt-28">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-h-5 text-sm text-muted">
                  {loading && !data ? (
                    <span className="skeleton inline-block h-4 w-40 align-middle" />
                  ) : (
                    <p>
                      Showing{" "}
                      <span className="font-bold text-text">
                        {from}–{to}
                      </span>{" "}
                      of <span className="font-bold text-text">{total}</span>{" "}
                      {total === 1 ? "doctor" : "doctors"}
                      {loading && data && (
                        <Spinner className="ml-2 inline h-3.5 w-3.5 text-brand" />
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="sort-doctors" className="shrink-0 text-xs font-semibold text-muted">
                    Sort by
                  </label>
                  <select
                    id="sort-doctors"
                    value={params.sort || ""}
                    onChange={(event) => updateParams({ sort: event.target.value })}
                    className="select !w-auto min-w-[190px] !rounded-full !py-2 !text-xs !font-semibold"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active filter chips */}
              {hasFilters && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-muted">Active:</span>
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => removeFilter(chip.key)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-strong transition-colors hover:border-brand hover:bg-brand/20"
                      aria-label={`Remove filter ${chip.label}`}
                    >
                      {chip.label}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cursor-pointer text-xs font-bold text-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-text"
                  >
                    Clear all
                  </button>
                </div>
              )}

              <div className="mt-6">
                {loading && !data ? (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <DoctorCardSkeleton key={index} />
                    ))}
                  </div>
                ) : error && !data ? (
                  <ErrorState
                    title="We could not load the doctors"
                    message={error}
                    onRetry={() => reload()}
                  />
                ) : error ? (
                  <>
                    <div className="mb-4">
                      <ErrorState
                        title="Could not refresh results"
                        message={error}
                        onRetry={() => reload()}
                      />
                    </div>
                    <ResultsGrid items={items} />
                  </>
                ) : items.length === 0 ? (
                  <EmptyState
                    icon={Stethoscope}
                    title="No doctors match your filters"
                    description="Try a different specialty, widen the fee range, or clear a filter to see more specialists."
                    action={
                      <button type="button" onClick={clearFilters} className="btn btn-primary">
                        <RotateCcw className="h-4 w-4" />
                        Clear all filters
                      </button>
                    }
                  />
                ) : (
                  <ResultsGrid items={items} />
                )}

                {data && totalPages > 1 && (
                  <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

function ResultsGrid({ items }) {
  return (
    <div className="grid animate-fade-in gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((doctor) => (
        <DoctorCard key={String(doctor._id)} doctor={doctor} />
      ))}
    </div>
  );
}
