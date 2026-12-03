import { useEffect, useState } from "react";
import { Plus, Trash2, Upload, FileText, Save, GraduationCap, Briefcase, Link2, UserRound, Sparkles } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import PageHeader from "../../components/PageHeader";
import TagInput from "../../components/TagInput";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { fileUrl } from "../../utils/helpers";
import { profileScore } from "./profileScore";

const emptyEducation = { institution: "", degree: "", field: "", startYear: "", endYear: "", grade: "" };
const emptyExperience = { title: "", company: "", startDate: "", endDate: "", description: "" };

const Section = ({ icon: Icon, title, children, action }) => (
  <div className="card p-6">
    <div className="mb-5 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Icon className="h-5 w-5 text-brand-500" /> {title}
      </h2>
      {action}
    </div>
    {children}
  </div>
);

const CandidateProfile = () => {
  const { updateUser } = useAuth();
  const showToast = useToast();
  const [form, setForm] = useState(null);
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fillForm = (data) => {
    setProfile(data);
    setForm({
      name: data.user?.name || "",
      headline: data.headline || "",
      phone: data.phone || "",
      location: data.location || "",
      about: data.about || "",
      cgpa: data.cgpa || "",
      graduationYear: data.graduationYear || "",
      experienceYears: data.experienceYears || 0,
      skills: data.skills || [],
      education: data.education || [],
      experience: data.experience || [],
      links: { portfolio: "", github: "", linkedin: "", ...data.links },
    });
  };

  useEffect(() => {
    api.get("/profile/me").then((res) => fillForm(res.data.profile)).catch((err) => showToast(getError(err), "error"));
  }, []);

  if (!form) return <Loader text="Loading profile..." />;

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateItem = (list, index, key, value) => {
    const copy = [...form[list]];
    copy[index] = { ...copy[index], [key]: value };
    update(list, copy);
  };

  const removeItem = (list, index) => update(list, form[list].filter((_, i) => i !== index));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return showToast("Name is required", "error");
    if (form.cgpa && (form.cgpa < 0 || form.cgpa > 10)) return showToast("CGPA must be between 0 and 10", "error");
    const badEducation = form.education.some((item) => !item.institution || !item.degree);
    if (badEducation) return showToast("Each education entry needs institution and degree", "error");
    const badExperience = form.experience.some((item) => !item.title || !item.company);
    if (badExperience) return showToast("Each experience entry needs title and company", "error");

    setSaving(true);
    try {
      const payload = {
        ...form,
        cgpa: Number(form.cgpa) || 0,
        graduationYear: Number(form.graduationYear) || undefined,
        experienceYears: Number(form.experienceYears) || 0,
      };
      const res = await api.put("/profile/me", payload);
      fillForm(res.data.profile);
      updateUser({ name: form.name });
      showToast("Profile saved successfully");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") return showToast("Only PDF files are allowed", "error");
    if (file.size > 2 * 1024 * 1024) return showToast("File must be smaller than 2 MB", "error");
    const formData = new FormData();
    formData.append("resume", file);
    setUploading(true);
    try {
      const res = await api.post("/profile/me/resume", formData);
      setProfile(res.data.profile);
      showToast("Resume uploaded");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const score = profileScore(profile);

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="My Profile"
        subtitle={`Profile strength: ${score}% · A complete profile improves your eligibility score.`}
        action={
          <button className="btn-primary" disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save profile"}
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section icon={UserRound} title="Personal details">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full name</label>
                <input className="input" value={form.name} onChange={(e) => update("name", e.target.value)} />
              </div>
              <div>
                <label className="label">Headline</label>
                <input className="input" value={form.headline} onChange={(e) => update("headline", e.target.value)} placeholder="e.g. B.Tech CSE | ML Enthusiast" maxLength={120} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="label">Location</label>
                <input className="input" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="City" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">About me</label>
                <textarea rows={4} className="input" value={form.about} onChange={(e) => update("about", e.target.value)} maxLength={1000} placeholder="A short summary about yourself, your interests and goals" />
              </div>
            </div>
          </Section>

          <Section icon={Sparkles} title="Skills & academics">
            <label className="label">Skills</label>
            <TagInput value={form.skills} onChange={(skills) => update("skills", skills)} placeholder="Type a skill and press Enter" />
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">CGPA (out of 10)</label>
                <input type="number" step="0.01" min="0" max="10" className="input" value={form.cgpa} onChange={(e) => update("cgpa", e.target.value)} />
              </div>
              <div>
                <label className="label">Graduation year</label>
                <input type="number" className="input" value={form.graduationYear} onChange={(e) => update("graduationYear", e.target.value)} placeholder="2026" />
              </div>
              <div>
                <label className="label">Experience (years)</label>
                <input type="number" min="0" className="input" value={form.experienceYears} onChange={(e) => update("experienceYears", e.target.value)} />
              </div>
            </div>
          </Section>

          <Section
            icon={GraduationCap}
            title="Education"
            action={
              <button type="button" onClick={() => update("education", [...form.education, emptyEducation])} className="btn-outline btn-sm">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            }
          >
            {form.education.length === 0 && <p className="text-sm text-slate-400">No education added yet.</p>}
            <div className="space-y-4">
              {form.education.map((item, index) => (
                <div key={index} className="relative rounded-xl border border-slate-200 p-4">
                  <button type="button" onClick={() => removeItem("education", index)} className="absolute right-3 top-3 text-slate-300 hover:text-rose-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="grid gap-3 pr-6 sm:grid-cols-2">
                    <input className="input" placeholder="Institution *" value={item.institution} onChange={(e) => updateItem("education", index, "institution", e.target.value)} />
                    <input className="input" placeholder="Degree *" value={item.degree} onChange={(e) => updateItem("education", index, "degree", e.target.value)} />
                    <input className="input" placeholder="Field of study" value={item.field || ""} onChange={(e) => updateItem("education", index, "field", e.target.value)} />
                    <input className="input" placeholder="Grade / CGPA" value={item.grade || ""} onChange={(e) => updateItem("education", index, "grade", e.target.value)} />
                    <input type="number" className="input" placeholder="Start year" value={item.startYear || ""} onChange={(e) => updateItem("education", index, "startYear", e.target.value)} />
                    <input type="number" className="input" placeholder="End year" value={item.endYear || ""} onChange={(e) => updateItem("education", index, "endYear", e.target.value)} />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            icon={Briefcase}
            title="Experience"
            action={
              <button type="button" onClick={() => update("experience", [...form.experience, emptyExperience])} className="btn-outline btn-sm">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            }
          >
            {form.experience.length === 0 && <p className="text-sm text-slate-400">No experience added. Internships and projects count too!</p>}
            <div className="space-y-4">
              {form.experience.map((item, index) => (
                <div key={index} className="relative rounded-xl border border-slate-200 p-4">
                  <button type="button" onClick={() => removeItem("experience", index)} className="absolute right-3 top-3 text-slate-300 hover:text-rose-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="grid gap-3 pr-6 sm:grid-cols-2">
                    <input className="input" placeholder="Job title *" value={item.title} onChange={(e) => updateItem("experience", index, "title", e.target.value)} />
                    <input className="input" placeholder="Company *" value={item.company} onChange={(e) => updateItem("experience", index, "company", e.target.value)} />
                    <input className="input" placeholder="Start (e.g. Jun 2024)" value={item.startDate || ""} onChange={(e) => updateItem("experience", index, "startDate", e.target.value)} />
                    <input className="input" placeholder="End (e.g. Present)" value={item.endDate || ""} onChange={(e) => updateItem("experience", index, "endDate", e.target.value)} />
                    <textarea rows={2} className="input sm:col-span-2" placeholder="What did you work on?" value={item.description || ""} onChange={(e) => updateItem("experience", index, "description", e.target.value)} />
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section icon={FileText} title="Resume">
            {profile?.resumeUrl ? (
              <a href={fileUrl(profile.resumeUrl)} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:border-brand-300">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><FileText className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-700">{profile.resumeName || "resume.pdf"}</span>
                  <span className="text-xs text-brand-600">Click to view</span>
                </span>
              </a>
            ) : (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">No resume uploaded. You need one to apply for jobs.</p>
            )}
            <label className="btn-outline mt-4 w-full cursor-pointer">
              <Upload className="h-4 w-4" /> {uploading ? "Uploading..." : profile?.resumeUrl ? "Replace resume" : "Upload resume"}
              <input type="file" accept="application/pdf" className="hidden" onChange={handleResume} disabled={uploading} />
            </label>
            <p className="mt-2 text-center text-xs text-slate-400">PDF only, max 2 MB</p>
          </Section>

          <Section icon={Link2} title="Links">
            <div className="space-y-3">
              {[
                ["portfolio", "Portfolio website"],
                ["github", "GitHub profile"],
                ["linkedin", "LinkedIn profile"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input
                    type="url"
                    className="input"
                    value={form.links[key]}
                    onChange={(e) => update("links", { ...form.links, [key]: e.target.value })}
                    placeholder="https://"
                  />
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </form>
  );
};

export default CandidateProfile;
