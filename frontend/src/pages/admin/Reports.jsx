import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flag, CheckCircle2, Power, Trash2 } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { timeAgo } from "../../utils/helpers";

const Reports = () => {
  const showToast = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteReport, setDeleteReport] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .get("/admin/reports")
      .then((res) => setReports(res.data.reports))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const resolve = async (id) => {
    try {
      await api.put(`/admin/reports/${id}/resolve`);
      showToast("Report marked as resolved");
      load();
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  const closeJob = async (report) => {
    try {
      await api.put(`/admin/jobs/${report.job._id}/status`, { status: "closed" });
      await api.put(`/admin/reports/${report._id}/resolve`);
      showToast("Job closed and report resolved");
      load();
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  const removeJob = async () => {
    setBusy(true);
    try {
      await api.delete(`/jobs/${deleteReport.job._id}`);
      showToast("Job deleted");
      setDeleteReport(null);
      load();
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Reported Listings" subtitle="Candidates can report suspicious or misleading job posts." />
      {loading ? (
        <Loader />
      ) : reports.length === 0 ? (
        <EmptyState icon={Flag} title="No reports" message="Reported job listings will appear here." />
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report._id} className={`card p-5 ${report.status === "resolved" ? "opacity-70" : ""}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Flag className="h-5 w-5" /></span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {report.job ? (
                      <Link to={`/jobs/${report.job._id}`} className="font-semibold text-slate-800 hover:text-brand-700">{report.job.title}</Link>
                    ) : (
                      <span className="font-semibold text-slate-400">Deleted job</span>
                    )}
                    <span className="text-sm text-slate-500">· {report.job?.company?.name}</span>
                    <StatusBadge status={report.status} />
                    {report.job && <StatusBadge status={report.job.status} />}
                  </div>
                  <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">"{report.reason}"</p>
                  <p className="mt-2 text-xs text-slate-400">Reported by {report.reportedBy?.name} ({report.reportedBy?.email}) · {timeAgo(report.createdAt)}</p>
                </div>
              </div>
              {report.status === "open" && report.job && (
                <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                  <button onClick={() => resolve(report._id)} className="btn-outline btn-sm"><CheckCircle2 className="h-3.5 w-3.5" /> Dismiss</button>
                  <button onClick={() => closeJob(report)} className="btn-sm btn bg-amber-50 text-amber-700 hover:bg-amber-100"><Power className="h-3.5 w-3.5" /> Close job</button>
                  <button onClick={() => setDeleteReport(report)} className="btn-danger btn-sm"><Trash2 className="h-3.5 w-3.5" /> Delete job</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteReport)}
        title="Delete reported job?"
        message="The job, its applications and its reports will be permanently deleted."
        loading={busy}
        onConfirm={removeJob}
        onClose={() => setDeleteReport(null)}
      />
    </div>
  );
};

export default Reports;
