import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowRight,
  GraduationCap,
  Briefcase,
  Laptop,
  Building2,
  UserRoundCheck,
  Send,
  ListChecks,
  ShieldCheck,
  Target,
  Bell,
} from "lucide-react";
import api from "../../api/axios";
import JobCard from "../../components/JobCard";
import CompanyLogo from "../../components/CompanyLogo";
import Loader from "../../components/Loader";

const quickFilters = [
  { label: "Internships", icon: GraduationCap, query: "type=Internship" },
  { label: "Full-time", icon: Briefcase, query: "type=Full-time" },
  { label: "Remote", icon: Laptop, query: "workMode=Remote" },
  { label: "Python", icon: Target, query: "skills=Python" },
  { label: "React", icon: Target, query: "skills=React" },
  { label: "Freshers", icon: UserRoundCheck, query: "experience=0" },
];

const steps = [
  { icon: UserRoundCheck, title: "Build your profile", text: "Add education, skills, experience, links and upload your resume PDF." },
  { icon: ListChecks, title: "Check eligibility", text: "See instantly how well your profile matches each job's requirements." },
  { icon: Send, title: "Apply in one click", text: "Send your resume with a cover letter. Duplicate applications are blocked." },
  { icon: Bell, title: "Track every update", text: "Get notified when recruiters shortlist, interview or select you." },
];

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get("/jobs?limit=6"), api.get("/companies")])
      .then(([jobRes, companyRes]) => {
        setJobs(jobRes.data.jobs);
        setTotal(jobRes.data.total);
        setCompanies(companyRes.data.companies);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set("q", keyword);
    if (location) params.set("location", location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <>
      <section className="relative overflow-hidden bg-ink">
        <div className="grid-glow absolute inset-0" />
        <div className="absolute -right-40 top-1/2 h-[720px] w-[720px] -translate-y-1/2">
          <div className="orbit-ring orbit-spin inset-0">
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orbit shadow-[0_0_20px_4px_rgba(34,211,238,0.6)]" />
          </div>
          <div className="orbit-ring orbit-spin-reverse inset-[110px]">
            <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-brand-400 shadow-[0_0_18px_4px_rgba(138,123,255,0.6)]" />
          </div>
          <div className="orbit-ring inset-[220px]" />
          <div className="absolute inset-[300px] rounded-full bg-brand-600/30 blur-3xl" />
        </div>

        <div className="container-app relative py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-orbit" />
              {total} live opportunities right now
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl md:text-6xl">
              Put your career <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-orbit bg-clip-text text-transparent">into orbit.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 md:text-lg">
              Discover jobs and internships from verified companies, check your eligibility instantly and track every
              application from one simple dashboard.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/30 sm:flex-row">
              <label className="flex flex-1 items-center gap-2 px-3">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, skill or keyword"
                  className="w-full py-2.5 text-sm outline-none"
                />
              </label>
              <label className="flex flex-1 items-center gap-2 border-slate-200 px-3 sm:border-l">
                <MapPin className="h-5 w-5 text-slate-400" />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or Remote"
                  className="w-full py-2.5 text-sm outline-none"
                />
              </label>
              <button className="btn-primary px-6 py-3">Search Jobs</button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
              {quickFilters.map((item) => (
                <Link
                  key={item.label}
                  to={`/jobs?${item.query}`}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-orbit/50 hover:text-white"
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="container-app grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[
            { value: total, label: "Open positions" },
            { value: companies.length, label: "Verified companies" },
            { value: "5", label: "Hiring stages tracked" },
            { value: "100%", label: "Free for students" },
          ].map((item) => (
            <div key={item.label} className="text-center md:text-left">
              <p className="font-display text-3xl font-bold text-slate-900">{item.value}</p>
              <p className="text-sm text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-app py-16">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-brand-600">Fresh openings</p>
            <h2 className="mt-1 text-3xl font-bold">Latest jobs & internships</h2>
          </div>
          <Link to="/jobs" className="btn-outline">
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <Loader />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-16">
        <div className="container-app">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-brand-600">How it works</p>
            <h2 className="mt-1 text-3xl font-bold">From profile to offer letter</h2>
            <p className="mt-3 text-slate-500">A clear, step-by-step journey for students and fresh graduates.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="relative rounded-2xl border border-slate-200 p-6">
                <span className="absolute right-5 top-5 font-display text-4xl font-extrabold text-slate-100">0{index + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {companies.length > 0 && (
        <section className="container-app py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold text-brand-600">Trusted recruiters</p>
              <h2 className="mt-1 text-3xl font-bold">Verified companies hiring</h2>
            </div>
            <Link to="/companies" className="hidden text-sm font-semibold text-brand-600 hover:text-brand-700 sm:block">
              All companies →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {companies.slice(0, 4).map((company) => (
              <Link key={company._id} to={`/companies/${company._id}`} className="card flex items-center gap-3 p-4 transition hover:border-brand-200 hover:shadow-md">
                <CompanyLogo company={company} />
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate font-semibold text-slate-800">
                    {company.name} <ShieldCheck className="h-4 w-4 shrink-0 text-brand-500" />
                  </p>
                  <p className="truncate text-xs text-slate-500">{company.industry || "Technology"} · {company.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-app pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-500 px-6 py-12 text-center sm:px-12 md:text-left">
          <div className="orbit-ring -right-24 -top-24 h-72 w-72 border-white/20" />
          <div className="orbit-ring -right-10 -top-10 h-44 w-44 border-white/20" />
          <div className="relative flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold text-white">Hiring interns or freshers?</h2>
              <p className="mt-2 text-brand-100">
                Create a company profile, publish openings in minutes and manage every applicant through a simple
                status pipeline.
              </p>
            </div>
            <Link to="/register?role=employer" className="btn bg-white px-6 py-3 text-brand-700 hover:bg-brand-50">
              <Building2 className="h-4 w-4" /> Start hiring free
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
