import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Star, CalendarCheck, Trophy, ArrowRight, CheckCircle2, Circle, Search } from "lucide-react";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import CompanyLogo from "../../components/CompanyLogo";
import JobCard from "../../components/JobCard";
import EmptyState from "../../components/EmptyState";
import { formatDate } from "../../utils/helpers";
import { profileChecklist, profileScore } from "./profileScore";

const CandidateDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [profileRes, appRes] = await Promise.all([api.get("/profile/me"), api.get("/applications/mine")]);
      setProfile(profileRes.data.profile);
      setApplications(appRes.data.applications);
      const skills = profileRes.data.profile.skills.join(",");
      const jobRes = await api.get(`/jobs?limit=6${skills ? `&skills=${encodeURIComponent(skills)}` : ""}`);
      const appliedIds = appRes.data.applications.map((item) => item.job?._id);
      setRecommended(jobRes.data.jobs.filter((job) => !appliedIds.includes(job._id)).slice(0, 3));
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading your dashboard..." />;

  const count = (status) => applications.filter((item) => item.status === status).length;
  const score = profileScore(profile);
  const checklist = profileChecklist(profile);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-ink via-brand-900 to-brand-700 p-6 text-white sm:p-8">
        <div className="orbit-ring -right-16 -top-16 h-56 w-56 border-white/15" />
        <div className="orbit-ring -right-4 -top-4 h-32 w-32 border-white/15" />
        <div className="relative">
          <h1 className="text-2xl font-bold text-white">Candidate Dashboard</h1>
          <p className="mt-1 max-w-lg text-sm text-slate-300">
            {profile?.headline || "Complete your profile so recruiters can discover you."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/jobs" className="btn bg-white text-brand-700 hover:bg-brand-50"><Search className="h-4 w-4" /> Find jobs</Link>
            <Link to="/candidate/profile" className="btn border border-white/20 text-white hover:bg-white/10">Edit profile</Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={FileText} label="Total applications" value={applications.length} />
        <StatCard icon={Star} label="Shortlisted" value={count("Shortlisted")} tone="amber" />
        <StatCard icon={CalendarCheck} label="Interviews" value={count("Interview")} tone="violet" />
        <StatCard icon={Trophy} label="Selected" value={count("Selected")} tone="emerald" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent applications</h2>
            <Link to="/candidate/applications" className="text-sm font-semibold text-brand-600">View all</Link>
          </div>
          {applications.length === 0 ? (
            <EmptyState title="No applications yet" message="Start applying to jobs that match your skills." action={<Link to="/jobs" className="btn-primary">Browse jobs</Link>} />
          ) : (
            <div className="divide-y divide-slate-100">
              {applications.slice(0, 5).map((item) => (
                <div key={item._id} className="flex items-center gap-3 py-3">
                  <CompanyLogo company={item.job?.company} size="h-10 w-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/jobs/${item.job?._id}`} className="block truncate text-sm font-semibold text-slate-800 hover:text-brand-700">
                      {item.job?.title || "Job removed"}
                    </Link>
                    <p className="text-xs text-slate-500">{item.job?.company?.name} · Applied {formatDate(item.appliedAt)}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold">Profile strength</h2>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-900">{score}%</span>
            <span className="text-xs text-slate-500">{score === 100 ? "All set!" : "Keep going"}</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-orbit transition-all" style={{ width: `${score}%` }} />
          </div>
          <ul className="mt-5 space-y-2">
            {checklist.map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-sm">
                {item.done ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4 text-slate-300" />}
                <span className={item.done ? "text-slate-600" : "text-slate-400"}>{item.label}</span>
              </li>
            ))}
          </ul>
          {score < 100 && (
            <Link to="/candidate/profile" className="btn-outline mt-5 w-full">Complete profile <ArrowRight className="h-4 w-4" /></Link>
          )}
        </div>
      </div>

      {recommended.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold">Recommended for your skills</h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recommended.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateDashboard;
