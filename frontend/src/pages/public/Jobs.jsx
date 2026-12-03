import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, SearchX } from "lucide-react";
import api, { getError } from "../../api/axios";
import JobCard from "../../components/JobCard";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import Pagination from "../../components/Pagination";
import { JOB_TYPES, WORK_MODES } from "../../utils/helpers";

const emptyFilters = { q: "", location: "", type: "", workMode: "", skills: "", experience: "", sort: "" };

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(emptyFilters);
  const [data, setData] = useState({ jobs: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const page = Number(searchParams.get("page")) || 1;

  useEffect(() => {
    const current = { ...emptyFilters };
    Object.keys(emptyFilters).forEach((key) => {
      current[key] = searchParams.get(key) || "";
    });
    setFilters(current);
    setLoading(true);
    setError("");
    api
      .get(`/jobs?${searchParams.toString()}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const applyFilters = (next) => {
    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (value !== "") params.set(key, value);
    });
    setSearchParams(params);
    setShowFilters(false);
  };

  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  const quickSet = (key, value) => applyFilters({ ...filters, [key]: value });

  const changePage = (num) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", num);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeCount = Object.entries(filters).filter(([key, value]) => value && key !== "sort").length;

  const filterPanel = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        applyFilters(filters);
      }}
      className="card space-y-5 p-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filters</h3>
        {activeCount > 0 && (
          <button type="button" onClick={() => applyFilters(emptyFilters)} className="text-xs font-semibold text-brand-600">
            Clear all
          </button>
        )}
      </div>
      <div>
        <label className="label">Location</label>
        <input className="input" value={filters.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Bengaluru" />
      </div>
      <div>
        <label className="label">Job type</label>
        <div className="grid grid-cols-2 gap-2">
          {["", ...JOB_TYPES].map((type) => (
            <button
              type="button"
              key={type || "all"}
              onClick={() => quickSet("type", type)}
              className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                filters.type === type ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {type || "All types"}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Work mode</label>
        <select className="input" value={filters.workMode} onChange={(e) => quickSet("workMode", e.target.value)}>
          <option value="">Any</option>
          {WORK_MODES.map((mode) => (
            <option key={mode}>{mode}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Skills</label>
        <input className="input" value={filters.skills} onChange={(e) => update("skills", e.target.value)} placeholder="e.g. React, Python" />
        <p className="mt-1 text-xs text-slate-400">Separate multiple skills with commas</p>
      </div>
      <div>
        <label className="label">My experience</label>
        <select className="input" value={filters.experience} onChange={(e) => quickSet("experience", e.target.value)}>
          <option value="">Any experience</option>
          <option value="0">Fresher (0 years)</option>
          <option value="1">1 year</option>
          <option value="2">2 years</option>
          <option value="3">3+ years</option>
        </select>
      </div>
      <button className="btn-primary w-full">Apply Filters</button>
    </form>
  );

  return (
    <div>
      <section className="bg-ink">
        <div className="container-app py-10">
          <h1 className="text-3xl font-bold text-white">Find your next opportunity</h1>
          <p className="mt-1 text-slate-400">Search jobs and internships by keyword, location, type and skills.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyFilters(filters);
            }}
            className="mt-6 flex gap-2 rounded-2xl bg-white p-2"
          >
            <label className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                value={filters.q}
                onChange={(e) => update("q", e.target.value)}
                placeholder="Search by title, skill or keyword"
                className="w-full py-2 text-sm outline-none"
              />
            </label>
            <button className="btn-primary">Search</button>
          </form>
        </div>
      </section>

      <div className="container-app grid gap-6 py-8 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">
          <div className="sticky top-24">{filterPanel}</div>
        </div>

        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-900">{data.total}</span> opportunities found
            </p>
            <div className="flex items-center gap-2">
              <select className="input w-auto py-2" value={filters.sort} onChange={(e) => quickSet("sort", e.target.value)}>
                <option value="">Newest first</option>
                <option value="deadline">Deadline soon</option>
              </select>
              <button className="btn-outline lg:hidden" onClick={() => setShowFilters(true)}>
                <SlidersHorizontal className="h-4 w-4" />
                {activeCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-xs text-white">{activeCount}</span>}
              </button>
            </div>
          </div>

          {loading ? (
            <Loader text="Finding opportunities..." />
          ) : error ? (
            <EmptyState title="Could not load jobs" message={error} />
          ) : data.jobs.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching jobs"
              message="Try removing some filters or searching with a different keyword."
              action={<button onClick={() => applyFilters(emptyFilters)} className="btn-primary">Clear filters</button>}
            />
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {data.jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
              <Pagination page={page} pages={data.pages} onChange={changePage} />
            </>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/50 lg:hidden" onClick={() => setShowFilters(false)}>
          <div className="fade-in h-full w-full max-w-sm overflow-y-auto bg-slate-50 p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex justify-end">
              <button onClick={() => setShowFilters(false)} className="btn-ghost">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
