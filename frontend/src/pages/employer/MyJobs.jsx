import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, Pencil, Trash2, Users, Eye, Briefcase, Power } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { daysLeft, formatDate } from "../../utils/helpers";

const MyJobs = () => {
  const showToast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .get("/jobs/mine")
      .then((res) => setJobs(res.data.jobs))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (job) => {
    try {
      const status = job.status === "open" ? "closed" : "open";
      await api.put(`/jobs/${job._id}`, { status });
      showToast(`Job ${status === "open" ? "reopened" : "closed"}`);
      load();
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/jobs/${deleteId}`);
      showToast("Job deleted");
      setDeleteId(null);
      load();
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Job Posts"
        subtitle="Create, edit, close or delete your job and internship listings."
        action={<Link to="/employer/jobs/new" className="btn-primary"><PlusCircle className="h-4 w-4" /> Post a job</Link>}
      />
      {loading ? (
        <Loader />
      ) : jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No job posts yet" message="Your published openings will appear here." action={<Link to="/employer/jobs/new" className="btn-primary">Post your first job</Link>} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Job</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => {
                  const left = daysLeft(job.deadline);
                  return (
                    <tr key={job._id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{job.title}</p>
                        <p className="text-xs text-slate-500">{job.type} · {job.workMode} · {job.location}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-slate-700">{formatDate(job.deadline)}</p>
                        <p className={`text-xs ${left > 0 ? "text-slate-400" : "text-rose-500"}`}>{left > 0 ? `${left} days left` : "Expired"}</p>
                      </td>
                      <td className="px-5 py-4">
                        <Link to={`/employer/jobs/${job._id}/applicants`} className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline">
                          <Users className="h-4 w-4" /> {job.stats.total}
                        </Link>
                        <p className="text-xs text-slate-400">{job.stats.Shortlisted} shortlisted · {job.stats.Selected} selected</p>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={job.status} /></td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <Link to={`/jobs/${job._id}`} className="btn-ghost btn-sm" title="View"><Eye className="h-4 w-4" /></Link>
                          <Link to={`/employer/jobs/${job._id}/edit`} className="btn-ghost btn-sm" title="Edit"><Pencil className="h-4 w-4" /></Link>
                          <button onClick={() => toggleStatus(job)} className="btn-ghost btn-sm" title={job.status === "open" ? "Close job" : "Reopen job"}>
                            <Power className={`h-4 w-4 ${job.status === "open" ? "text-emerald-600" : "text-slate-400"}`} />
                          </button>
                          <button onClick={() => setDeleteId(job._id)} className="btn-ghost btn-sm text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete this job?"
        message="The job and all its applications will be permanently deleted. This cannot be undone."
        loading={busy}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
};

export default MyJobs;
