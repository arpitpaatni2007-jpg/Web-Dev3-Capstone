import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import AuthShell from "../../components/AuthShell";
import api, { getError } from "../../api/axios";
import { useToast } from "../../context/ToastContext";

const ForgotPassword = () => {
  const showToast = useToast();
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return showToast("Enter a valid email address", "error");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setResetToken(res.data.resetToken);
      showToast(res.data.message);
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot password?" subtitle="Enter your registered email to generate a password reset link.">
      {resetToken ? (
        <div className="card p-5">
          <p className="text-sm text-slate-600">
            In a production app this link would be emailed to you. For this demo project it is shown here and is valid
            for 15 minutes.
          </p>
          <Link to={`/reset-password/${resetToken}`} className="btn-primary mt-4 w-full">
            <KeyRound className="h-4 w-4" /> Open reset link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <button className="btn-primary w-full py-3" disabled={loading}>
            {loading ? "Generating..." : "Generate reset link"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-slate-500">
        Remembered it? <Link to="/login" className="font-semibold text-brand-600">Back to login</Link>
      </p>
    </AuthShell>
  );
};

export default ForgotPassword;
