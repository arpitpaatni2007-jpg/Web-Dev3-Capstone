import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pencil, Trash2, Power, Briefcase, Search } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/helpers";

const ManageJobs = () => {
  const showToast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get(`/admin/jobs${status ? `?status=${status}` : ""}`)
      .then((res) => setJobs(res.data.jobs))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [status]);

  const toggle = async (job) => {
    try {
      const next = job.status === "open" ? "closed" : "open";
      const res = await api.put(`/admin/jobs/${job._id}/status`, { status: next });
      showToast(res.data.message);
      load();
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  const remove = async () => {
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

  const filtered = jobs.filter((job) =>
    `${job.title} ${job.company?.name}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <PageHeader title="Job Listings" subtitle="Moderate every job and internship posted on the platform." />
      <div className="card mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title or company" />
        </label>
        <select className="input sm:w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>
      {loading ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs found" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Job</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-800">{job.title}</p>
                      <p className="text-xs text-slate-500">{job.type} · {job.location}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-slate-700">{job.company?.name}</p>
                      <StatusBadge status={job.company?.verificationStatus} />
                    </td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(job.deadline)}</td>
                    <td className="px-5 py-3 font-semibold text-slate-700">{job.applicantCount}</td>
                    <td className="px-5 py-3"><StatusBadge status={job.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Link to={`/jobs/${job._id}`} className="btn-ghost btn-sm" title="View"><Eye className="h-4 w-4" /></Link>
                        <Link to={`/admin/jobs/${job._id}/edit`} className="btn-ghost btn-sm" title="Edit"><Pencil className="h-4 w-4" /></Link>
                        <button onClick={() => toggle(job)} className="btn-ghost btn-sm" title={job.status === "open" ? "Close" : "Reopen"}>
                          <Power className={`h-4 w-4 ${job.status === "open" ? "text-emerald-600" : "text-slate-400"}`} />
                        </button>
                        <button onClick={() => setDeleteId(job._id)} className="btn-ghost btn-sm text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete this listing?"
        message="The job and all its applications will be removed permanently."
        loading={busy}
        onConfirm={remove}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
};

export default ManageJobs;
