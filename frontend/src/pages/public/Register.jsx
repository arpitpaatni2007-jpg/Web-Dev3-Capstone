import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GraduationCap, Building2, UserPlus } from "lucide-react";
import AuthShell from "../../components/AuthShell";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getError } from "../../api/axios";
import { dashboardPath } from "../../utils/helpers";

const roles = [
  { value: "candidate", title: "Student / Candidate", text: "Find jobs & internships", icon: GraduationCap },
  { value: "employer", title: "Recruiter / Employer", text: "Post jobs & hire talent", icon: Building2 },
];

const Register = () => {
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: searchParams.get("role") === "employer" ? "employer" : "candidate",
    companyName: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Name must be at least 2 characters";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address";
    if (form.password.length < 6) next.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) next.confirmPassword = "Passwords do not match";
    if (form.role === "employer" && !form.companyName.trim()) next.companyName = "Company name is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = form;
      const user = await register(payload);
      showToast("Account created successfully!");
      navigate(user.role === "candidate" ? "/candidate/profile" : "/employer/company");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Choose how you want to use CareerOrbit.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          {roles.map((role) => (
            <button
              type="button"
              key={role.value}
              onClick={() => update("role", role.value)}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                form.role === role.value ? "border-brand-500 bg-brand-50" : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <role.icon className={`h-6 w-6 ${form.role === role.value ? "text-brand-600" : "text-slate-400"}`} />
              <p className="mt-2 text-sm font-semibold text-slate-800">{role.title}</p>
              <p className="text-xs text-slate-500">{role.text}</p>
            </button>
          ))}
        </div>
        <div>
          <label className="label">Full name</label>
          <input className="input" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your full name" />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        {form.role === "employer" && (
          <div>
            <label className="label">Company name</label>
            <input className="input" value={form.companyName} onChange={(e) => update("companyName", e.target.value)} placeholder="e.g. TechNova Solutions" />
            {errors.companyName && <p className="field-error">{errors.companyName}</p>}
          </div>
        )}
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Min 6 characters" />
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input className="input" type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} placeholder="Repeat password" />
            {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
          </div>
        </div>
        <button className="btn-primary w-full py-3" disabled={loading}>
          <UserPlus className="h-4 w-4" /> {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account? <Link to="/login" className="font-semibold text-brand-600">Log in</Link>
      </p>
    </AuthShell>
  );
};

export default Register;
