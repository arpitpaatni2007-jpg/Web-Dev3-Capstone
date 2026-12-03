import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Users, FileText, ChevronRight, MapPin } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";
import { useToast } from "../../context/ToastContext";
import { fileUrl, formatDate, initials, STATUSES } from "../../utils/helpers";

const matchScore = (jobSkills, mySkills = []) => {
  if (!jobSkills.length) return 100;
  const lower = mySkills.map((s) => s.toLowerCase());
  return Math.round((jobSkills.filter((s) => lower.includes(s.toLowerCase())).length / jobSkills.length) * 100);
};

const Applicants = () => {
  const { id } = useParams();
  const showToast = useToast();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/applications/job/${id}`)
      .then((res) => {
        setJob(res.data.job);
        setApplications(res.data.applications);
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const changeStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      setApplications((list) => list.map((item) => (item._id === appId ? { ...item, status } : item)));
      showToast(`Status changed to ${status}. Candidate notified.`);
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  if (loading) return <Loader text="Loading applicants..." />;
  if (error) return <EmptyState title="Unable to load applicants" message={error} />;

  const filtered = tab === "All" ? applications : applications.filter((item) => item.status === tab);

  return (
    <div className="space-y-6">
      <div>
        <Link to="/employer/jobs" className="btn-ghost mb-2 px-2"><ArrowLeft className="h-4 w-4" /> My jobs</Link>
        <h1 className="text-2xl font-bold">Applicants for {job.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{applications.length} total applicants · {job.type} · {job.location}</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {["All", ...STATUSES].map((status) => {
          const total = status === "All" ? applications.length : applications.filter((item) => item.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setTab(status)}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === status ? "bg-ink text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"
              }`}
            >
              {status} <span className="ml-1 opacity-60">{total}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No applicants in this stage" message="Applicants will appear here as candidates apply." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((item) => {
            const score = matchScore(job.skills, item.profile?.skills);
            return (
              <div key={item._id} className="card p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                    {initials(item.candidate.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">{item.candidate.name}</p>
                    <p className="truncate text-sm text-slate-500">{item.profile?.headline || item.candidate.email}</p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-400">
                      {item.profile?.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.profile.location}</span>}
                      <span>CGPA {item.profile?.cgpa || "-"}</span>
                      <span>Applied {formatDate(item.appliedAt)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${score >= 75 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-rose-600"}`}>{score}%</p>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">skill match</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(item.profile?.skills || []).slice(0, 6).map((skill) => (
                    <span
                      key={skill}
                      className={`chip ${job.skills.some((s) => s.toLowerCase() === skill.toLowerCase()) ? "bg-emerald-50 text-emerald-700" : ""}`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <StatusBadge status={item.status} />
                  <select className="input w-auto py-1.5 text-xs" value={item.status} onChange={(e) => changeStatus(item._id, e.target.value)}>
                    {STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <a href={fileUrl(item.resumeSnapshot.url)} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                    <FileText className="h-3.5 w-3.5" /> Resume
                  </a>
                  <Link to={`/employer/applications/${item._id}`} className="btn-primary btn-sm ml-auto">
                    Review <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Applicants;
