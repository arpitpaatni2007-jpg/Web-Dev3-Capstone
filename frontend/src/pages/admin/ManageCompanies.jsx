import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, XCircle, Building2, ExternalLink, RotateCcw } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import CompanyLogo from "../../components/CompanyLogo";
import { useToast } from "../../context/ToastContext";

const ManageCompanies = () => {
  const showToast = useToast();
  const [companies, setCompanies] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/admin/companies${status ? `?status=${status}` : ""}`)
      .then((res) => setCompanies(res.data.companies))
      .finally(() => setLoading(false));
  }, [status]);

  const verify = async (company, next) => {
    try {
      const res = await api.put(`/admin/companies/${company._id}/verify`, { status: next });
      showToast(res.data.message);
      setCompanies((list) =>
        list
          .map((item) => (item._id === company._id ? { ...item, verificationStatus: next } : item))
          .filter((item) => !status || item.verificationStatus === status)
      );
    } catch (err) {
      showToast(getError(err), "error");
    }
  };

  return (
    <div>
      <PageHeader title="Companies" subtitle="Review and verify recruiter companies." />
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {[["", "All"], ["pending", "Pending"], ["verified", "Verified"], ["rejected", "Rejected"]].map(([value, label]) => (
          <button
            key={label}
            onClick={() => setStatus(value)}
            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold ${status === value ? "bg-ink text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {loading ? (
        <Loader />
      ) : companies.length === 0 ? (
        <EmptyState icon={Building2} title="No companies in this list" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <div key={company._id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <CompanyLogo company={company} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-800">{company.name}</p>
                  <p className="text-xs text-slate-500">{company.industry || "Industry not set"} · {company.location || "-"}</p>
                </div>
                <StatusBadge status={company.verificationStatus} />
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-slate-500">{company.description || "No description provided."}</p>
              <div className="mt-3 space-y-1 text-xs text-slate-500">
                <p>Owner: <span className="font-medium text-slate-700">{company.owner?.name}</span> ({company.owner?.email})</p>
                <p>Job posts: <span className="font-medium text-slate-700">{company.jobCount}</span></p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 mt-4">
                {company.verificationStatus !== "verified" && (
                  <button onClick={() => verify(company, "verified")} className="btn-sm btn bg-emerald-600 text-white hover:bg-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verify
                  </button>
                )}
                {company.verificationStatus !== "rejected" && (
                  <button onClick={() => verify(company, "rejected")} className="btn-sm btn bg-rose-50 text-rose-700 hover:bg-rose-100">
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                {company.verificationStatus !== "pending" && (
                  <button onClick={() => verify(company, "pending")} className="btn-ghost btn-sm">
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                )}
                <Link to={`/companies/${company._id}`} className="btn-ghost btn-sm ml-auto"><ExternalLink className="h-3.5 w-3.5" /></Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageCompanies;
