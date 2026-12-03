import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, MapPin, Calendar, Eye, Trash2, Check, X as XIcon } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import CompanyLogo from "../../components/CompanyLogo";
import Modal from "../../components/Modal";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { fileUrl, formatDate, STATUSES } from "../../utils/helpers";

const pipeline = ["Applied", "Shortlisted", "Interview", "Selected"];

const Progress = ({ status }) => {
  const rejected = status === "Rejected";
  const current = pipeline.indexOf(status);

  return (
    <div className="flex items-center">
      {pipeline.map((step, index) => {
        const done = !rejected && index <= current;
        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${done ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className={`mt-1 hidden text-[10px] font-medium sm:block ${done ? "text-brand-700" : "text-slate-400"}`}>{step}</span>
            </div>
            {index < pipeline.length - 1 && <div className={`mx-1 h-0.5 flex-1 ${!rejected && index < current ? "bg-brand-600" : "bg-slate-200"}`} />}
          </div>
        );
      })}
      {rejected && (
        <span className="ml-3 flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
          <XIcon className="h-3 w-3" /> Rejected
        </span>
      )}
    </div>
  );
};

const MyApplications = () => {
  const showToast = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("All");
  const [viewing, setViewing] = useState(null);
  const [withdrawId, setWithdrawId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/applications/mine")
      .then((res) => setApplications(res.data.applications))
      .catch((err) => showToast(getError(err), "error"))
      .finally(() => setLoading(false));
  }, []);

  const withdraw = async () => {
    setBusy(true);
    try {
      await api.delete(`/applications/${withdrawId}`);
      setApplications((list) => list.filter((item) => item._id !== withdrawId));
      showToast("Application withdrawn");
      setWithdrawId(null);
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const filtered = tab === "All" ? applications : applications.filter((item) => item.status === tab);

  return (
    <div className="space-y-6">
      <PageHeader title="My Applications" subtitle="Track the status of every job and internship you applied for." />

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

      {loading ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileText} title="No applications here" message="Applications you submit will appear in this list." action={<Link to="/jobs" className="btn-primary">Browse jobs</Link>} />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div key={item._id} className="card p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <CompanyLogo company={item.job?.company} />
                  <div className="min-w-0">
                    <Link to={`/jobs/${item.job?._id}`} className="block truncate font-semibold text-slate-800 hover:text-brand-700">
                      {item.job?.title || "Job no longer available"}
                    </Link>
                    <p className="text-sm text-slate-500">{item.job?.company?.name}</p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.job?.location}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Applied {formatDate(item.appliedAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="w-full lg:w-80"><Progress status={item.status} /></div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <button onClick={() => setViewing(item)} className="btn-outline btn-sm"><Eye className="h-3.5 w-3.5" /> View</button>
                  {item.status === "Applied" && (
                    <button onClick={() => setWithdrawId(item._id)} className="btn-ghost btn-sm text-rose-600 hover:bg-rose-50" title="Withdraw">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(viewing)} title="Application details" onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-400">Position</p>
              <p className="font-semibold text-slate-800">{viewing.job?.title} · {viewing.job?.company?.name}</p>
            </div>
            <div className="flex gap-6">
              <div>
                <p className="text-xs text-slate-400">Status</p>
                <StatusBadge status={viewing.status} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Last updated</p>
                <p className="text-sm text-slate-700">{formatDate(viewing.updatedAt)}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400">Resume sent</p>
              <a href={fileUrl(viewing.resumeSnapshot.url)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-600 hover:underline">
                {viewing.resumeSnapshot.name}
              </a>
            </div>
            <div>
              <p className="text-xs text-slate-400">Cover letter</p>
              <p className="mt-1 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{viewing.coverLetter || "No cover letter"}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(withdrawId)}
        title="Withdraw application?"
        message="This will permanently remove your application. You can apply again later if the job is still open."
        confirmText="Withdraw"
        loading={busy}
        onConfirm={withdraw}
        onClose={() => setWithdrawId(null)}
      />
    </div>
  );
};

export default MyApplications;
