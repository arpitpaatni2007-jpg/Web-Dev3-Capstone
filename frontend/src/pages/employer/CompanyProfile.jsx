import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Save, Building2, ExternalLink } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import CompanyLogo from "../../components/CompanyLogo";
import { useToast } from "../../context/ToastContext";

const empty = {
  name: "",
  description: "",
  website: "",
  logo: "",
  industry: "",
  location: "",
  size: "",
  recruiterName: "",
  recruiterDesignation: "",
};

const CompanyProfile = () => {
  const showToast = useToast();
  const [form, setForm] = useState(empty);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/companies/me")
      .then((res) => {
        if (res.data.company) {
          setCompany(res.data.company);
          setForm({ ...empty, ...res.data.company });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return showToast("Company name is required", "error");
    if (form.website && !/^https?:\/\//.test(form.website)) return showToast("Website must start with http:// or https://", "error");
    setSaving(true);
    try {
      const res = await api.put("/companies/me", form);
      setCompany(res.data.company);
      showToast("Company profile saved");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl">
      <PageHeader
        title="Company Profile"
        subtitle="This information appears on your job posts and public company page."
        action={
          <div className="flex gap-2">
            {company && (
              <Link to={`/companies/${company._id}`} className="btn-outline"><ExternalLink className="h-4 w-4" /> Public page</Link>
            )}
            <button className="btn-primary" disabled={saving}><Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}</button>
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Building2 className="h-5 w-5 text-brand-500" /> Company details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Company name *</label>
              <input className="input" value={form.name} onChange={(e) => update("name", e.target.value)} />
            </div>
            <div>
              <label className="label">Industry</label>
              <input className="input" value={form.industry} onChange={(e) => update("industry", e.target.value)} placeholder="e.g. Artificial Intelligence" />
            </div>
            <div>
              <label className="label">Company size</label>
              <select className="input" value={form.size} onChange={(e) => update("size", e.target.value)}>
                <option value="">Select size</option>
                {["1-10", "11-50", "51-200", "201-500", "500+"].map((size) => <option key={size}>{size}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Headquarters</label>
              <input className="input" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="City" />
            </div>
            <div>
              <label className="label">Website</label>
              <input className="input" value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="https://company.com" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Logo URL</label>
              <input className="input" value={form.logo} onChange={(e) => update("logo", e.target.value)} placeholder="https://company.com/logo.png" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">About the company</label>
              <textarea rows={5} className="input" value={form.description} onChange={(e) => update("description", e.target.value)} maxLength={2000} />
            </div>
          </div>
          <h2 className="pt-2 text-lg font-semibold">Recruiter details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Recruiter name</label>
              <input className="input" value={form.recruiterName} onChange={(e) => update("recruiterName", e.target.value)} />
            </div>
            <div>
              <label className="label">Designation</label>
              <input className="input" value={form.recruiterDesignation} onChange={(e) => update("recruiterDesignation", e.target.value)} placeholder="e.g. HR Manager" />
            </div>
          </div>
        </div>
        <div className="card h-fit p-6 text-center">
          <div className="flex justify-center"><CompanyLogo company={form} size="h-20 w-20 text-2xl" /></div>
          <p className="mt-3 font-semibold text-slate-800">{form.name || "Your company"}</p>
          <p className="text-sm text-slate-500">{form.industry || "Industry"}</p>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="mb-2 text-xs text-slate-400">Verification status</p>
            <StatusBadge status={company?.verificationStatus || "pending"} />
            <p className="mt-3 text-xs text-slate-400">The admin team reviews new companies. Verified companies get a badge on all their job posts.</p>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CompanyProfile;
