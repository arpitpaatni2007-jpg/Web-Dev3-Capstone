import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Users, CalendarCheck, Trophy, PlusCircle, AlertTriangle, BadgeCheck, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { daysLeft, STATUSES } from "../../utils/helpers";

const barColors = {
  Applied: "bg-sky-500",
  Shortlisted: "bg-amber-500",
  Interview: "bg-violet-500",
  Selected: "bg-emerald-500",
  Rejected: "bg-rose-500",
};

const EmployerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/jobs/mine"), api.get("/companies/me")])
      .then(([jobRes, companyRes]) => {
        setJobs(jobRes.data.jobs);
        setCompany(companyRes.data.company);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  const totals = STATUSES.reduce((acc, status) => {
    acc[status] = jobs.reduce((sum, job) => sum + job.stats[status], 0);
    return acc;
  }, {});
  const totalApplicants = jobs.reduce((sum, job) => sum + job.stats.total, 0);
  const activeJobs = jobs.filter((job) => job.status === "open" && daysLeft(job.deadline) > 0).length;
  const maxCount = Math.max(...Object.values(totals), 1);

  return (
    <div className="space-y-6">
      {company?.verificationStatus === "pending" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800">
            Your company is <b>pending admin verification</b>. You can still post jobs, but the verified badge will appear only after approval.
          </p>
        </div>
      )}
      {company?.verificationStatus === "rejected" && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
          <p className="text-sm text-rose-800">Your company was rejected by the admin. Update your company profile or contact support.</p>
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-ink via-brand-900 to-brand-700 p-6 sm:p-8">
        <div className="orbit-ring -right-16 -top-16 h-56 w-56 border-white/15" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
              {company?.name || "Recruiter Dashboard"}
              {company?.verificationStatus === "verified" && <BadgeCheck className="h-6 w-6 text-orbit" />}
            </h1>
            <p className="mt-1 text-sm text-slate-300">Manage your openings and move candidates through your hiring pipeline.</p>
          </div>
          <Link to="/employer/jobs/new" className="btn bg-white text-brand-700 hover:bg-brand-50">
            <PlusCircle className="h-4 w-4" /> Post a new job
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Briefcase} label="Active job posts" value={activeJobs} hint={`${jobs.length} total`} />
        <StatCard icon={Users} label="Total applicants" value={totalApplicants} tone="cyan" />
        <StatCard icon={CalendarCheck} label="In interview" value={totals.Interview} tone="violet" />
        <StatCard icon={Trophy} label="Selected" value={totals.Selected} tone="emerald" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card p-6">
          <h2 className="text-lg font-semibold">Hiring pipeline</h2>
          <p className="text-xs text-slate-500">Applicants by status across all jobs</p>
          <div className="mt-6 space-y-4">
            {STATUSES.map((status) => (
              <div key={status}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-slate-600">{status}</span>
                  <span className="font-semibold text-slate-800">{totals[status]}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${barColors[status]}`} style={{ width: `${(totals[status] / maxCount) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your job posts</h2>
            <Link to="/employer/jobs" className="text-sm font-semibold text-brand-600">Manage all</Link>
          </div>
          {jobs.length === 0 ? (
            <EmptyState title="No jobs posted yet" message="Publish your first job or internship to start receiving applications." action={<Link to="/employer/jobs/new" className="btn-primary">Post a job</Link>} />
          ) : (
            <div className="divide-y divide-slate-100">
              {jobs.slice(0, 5).map((job) => (
                <div key={job._id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{job.title}</p>
                    <p className="text-xs text-slate-500">{job.type} · {job.location} · {daysLeft(job.deadline) > 0 ? `${daysLeft(job.deadline)} days left` : "Deadline passed"}</p>
                  </div>
                  <StatusBadge status={job.status} />
                  <Link to={`/employer/jobs/${job._id}/applicants`} className="btn-outline btn-sm">
                    {job.stats.total} applicants <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
