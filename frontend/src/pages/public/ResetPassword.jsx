import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import api, { getError } from "../../api/axios";
import { useToast } from "../../context/ToastContext";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return showToast("Password must be at least 6 characters", "error");
    if (password !== confirm) return showToast("Passwords do not match", "error");
    setLoading(true);
    try {
      const res = await api.post(`/auth/reset-password/${token}`, { password });
      showToast(res.data.message);
      navigate("/login");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password you have not used before.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">New password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <label className="label">Confirm password</label>
          <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <button className="btn-primary w-full py-3" disabled={loading}>
          {loading ? "Saving..." : "Reset password"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link to="/login" className="font-semibold text-brand-600">Back to login</Link>
      </p>
    </AuthShell>
  );
};

export default ResetPassword;
