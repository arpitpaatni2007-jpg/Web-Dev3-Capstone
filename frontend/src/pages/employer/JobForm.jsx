import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import PageHeader from "../../components/PageHeader";
import TagInput from "../../components/TagInput";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { JOB_TYPES, WORK_MODES } from "../../utils/helpers";

const empty = {
  title: "",
  description: "",
  type: "Internship",
  workMode: "On-site",
  location: "",
  salary: "",
  skills: [],
  minExperience: 0,
  minCgpa: 0,
  eligibility: "",
  openings: 1,
  deadline: "",
  status: "open",
};

const JobForm = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const backPath = user.role === "admin" ? "/admin/jobs" : "/employer/jobs";

  useEffect(() => {
    if (!id) return;
    api
      .get(`/jobs/${id}`)
      .then((res) => {
        const job = res.data.job;
        setForm({ ...empty, ...job, deadline: job.deadline.slice(0, 10) });
      })
      .catch((err) => showToast(getError(err), "error"))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 3) next.title = "Title must be at least 3 characters";
    if (form.description.trim().length < 30) next.description = "Description must be at least 30 characters";
    if (!form.location.trim()) next.location = "Location is required";
    if (form.skills.length === 0) next.skills = "Add at least one skill";
    if (!form.deadline) next.deadline = "Deadline is required";
    else if (!id && new Date(form.deadline) < new Date()) next.deadline = "Deadline must be in the future";
    if (form.minCgpa < 0 || form.minCgpa > 10) next.minCgpa = "CGPA must be 0-10";
    if (form.openings < 1) next.openings = "At least 1 opening";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return showToast("Please fix the highlighted fields", "error");
    setSaving(true);
    const payload = {
      ...form,
      minExperience: Number(form.minExperience),
      minCgpa: Number(form.minCgpa),
      openings: Number(form.openings),
      salary: form.salary || "Not disclosed",
    };
    try {
      if (id) {
        await api.put(`/jobs/${id}`, payload);
        showToast("Job updated successfully");
      } else {
        await api.post("/jobs", payload);
        showToast("Job published successfully");
      }
      navigate(backPath);
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  const FieldError = ({ name }) => (errors[name] ? <p className="field-error">{errors[name]}</p> : null);

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl" noValidate>
      <button type="button" onClick={() => navigate(-1)} className="btn-ghost mb-2 px-2"><ArrowLeft className="h-4 w-4" /> Back</button>
      <PageHeader title={id ? "Edit Job" : "Post a New Job"} subtitle="Fill in the details candidates need to decide and apply." />

      <div className="card space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Job title *</label>
            <input className="input" value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Machine Learning Intern" maxLength={100} />
            <FieldError name="title" />
          </div>
          <div>
            <label className="label">Job type *</label>
            <select className="input" value={form.type} onChange={(e) => update("type", e.target.value)}>
              {JOB_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Work mode</label>
            <select className="input" value={form.workMode} onChange={(e) => update("workMode", e.target.value)}>
              {WORK_MODES.map((mode) => <option key={mode}>{mode}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Location *</label>
            <input className="input" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Bengaluru or Remote" />
            <FieldError name="location" />
          </div>
          <div>
            <label className="label">{form.type === "Internship" ? "Stipend" : "Salary"}</label>
            <input className="input" value={form.salary} onChange={(e) => update("salary", e.target.value)} placeholder={form.type === "Internship" ? "₹20,000 / month" : "₹6 - 8 LPA"} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description *</label>
            <textarea rows={8} className="input" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Responsibilities, what you offer, selection process..." />
            <FieldError name="description" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Required skills *</label>
            <TagInput value={form.skills} onChange={(skills) => update("skills", skills)} placeholder="Type a skill and press Enter" />
            <FieldError name="skills" />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold">Eligibility & deadline</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Minimum CGPA</label>
              <input type="number" step="0.1" min="0" max="10" className="input" value={form.minCgpa} onChange={(e) => update("minCgpa", e.target.value)} />
              <FieldError name="minCgpa" />
            </div>
            <div>
              <label className="label">Min. experience (years)</label>
              <input type="number" min="0" className="input" value={form.minExperience} onChange={(e) => update("minExperience", e.target.value)} />
            </div>
            <div>
              <label className="label">Openings</label>
              <input type="number" min="1" className="input" value={form.openings} onChange={(e) => update("openings", e.target.value)} />
              <FieldError name="openings" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Eligibility note</label>
              <input className="input" value={form.eligibility} onChange={(e) => update("eligibility", e.target.value)} placeholder="e.g. B.Tech 2025/2026 batch, CSE/IT/AI&ML" />
            </div>
            <div>
              <label className="label">Application deadline *</label>
              <input type="date" className="input" value={form.deadline} onChange={(e) => update("deadline", e.target.value)} />
              <FieldError name="deadline" />
            </div>
            {id && (
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => update("status", e.target.value)}>
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-6">
          <button type="button" onClick={() => navigate(backPath)} className="btn-outline">Cancel</button>
          <button className="btn-primary" disabled={saving}><Save className="h-4 w-4" /> {saving ? "Saving..." : id ? "Update job" : "Publish job"}</button>
        </div>
      </div>
    </form>
  );
};

export default JobForm;
