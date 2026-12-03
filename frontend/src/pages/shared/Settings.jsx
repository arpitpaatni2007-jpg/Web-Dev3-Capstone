import { useState } from "react";
import { ShieldCheck, UserRound } from "lucide-react";
import api, { getError } from "../../api/axios";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/helpers";

const Settings = () => {
  const { user } = useAuth();
  const showToast = useToast();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) return showToast("New password must be at least 6 characters", "error");
    if (form.newPassword !== form.confirm) return showToast("Passwords do not match", "error");
    setLoading(true);
    try {
      const res = await api.put("/auth/change-password", form);
      showToast(res.data.message);
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account details and security." />
      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><UserRound className="h-5 w-5 text-brand-500" /> Account</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ["Name", user.name],
            ["Email", user.email],
            ["Role", user.role],
            ["Member since", formatDate(user.createdAt)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-400">{label}</dt>
              <dd className="text-sm font-semibold capitalize text-slate-700">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><ShieldCheck className="h-5 w-5 text-brand-500" /> Change password</h2>
        <div>
          <label className="label">Current password</label>
          <input type="password" className="input" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">New password</label>
            <input type="password" className="input" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
          </div>
        </div>
        <div className="flex justify-end">
          <button className="btn-primary" disabled={loading}>{loading ? "Updating..." : "Update password"}</button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
