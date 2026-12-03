import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Mail, Phone, MapPin, GraduationCap, Briefcase, Globe, Code2, Link2, Save } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";
import { useToast } from "../../context/ToastContext";
import { fileUrl, formatDate, initials, STATUSES } from "../../utils/helpers";

const ApplicantDetail = () => {
  const { id } = useParams();
  const showToast = useToast();
  const [application, setApplication] = useState(null);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/applications/${id}`)
      .then((res) => {
        setApplication(res.data.application);
        setProfile(res.data.profile);
        setStatus(res.data.application.status);
        setNotes(res.data.application.recruiterNotes || "");
      })
      .catch((err) => setError(getError(err)));
  }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/applications/${id}/status`, { status, recruiterNotes: notes });
      setApplication((prev) => ({ ...prev, status: res.data.application.status, recruiterNotes: res.data.application.recruiterNotes }));
      showToast(status !== application.status ? "Status updated and candidate notified" : "Notes saved");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setSaving(false);
    }
  };

  if (error) return <EmptyState title="Application not found" message={error} />;
  if (!application) return <Loader />;

  const { candidate, job } = application;
  const links = [
    { icon: Globe, label: "Portfolio", url: profile?.links?.portfolio },
    { icon: Code2, label: "GitHub", url: profile?.links?.github },
    { icon: Link2, label: "LinkedIn", url: profile?.links?.linkedin },
  ].filter((item) => item.url);

  return (
    <div className="space-y-6">
      <Link to={`/employer/jobs/${job._id}/applicants`} className="btn-ghost px-2"><ArrowLeft className="h-4 w-4" /> All applicants</Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-700">{initials(candidate.name)}</span>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">{candidate.name}</h1>
                <p className="text-sm text-slate-500">{profile?.headline}</p>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
                  <a href={`mailto:${candidate.email}`} className="flex items-center gap-1 hover:text-brand-600"><Mail className="h-4 w-4" />{candidate.email}</a>
                  {profile?.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" />{profile.phone}</span>}
                  {profile?.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{profile.location}</span>}
                </div>
              </div>
            </div>
            {profile?.about && <p className="mt-5 text-sm leading-relaxed text-slate-600">{profile.about}</p>}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                ["CGPA", profile?.cgpa || "-"],
                ["Graduation", profile?.graduationYear || "-"],
                ["Experience", `${profile?.experienceYears || 0} yrs`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-3 text-center">
                  <p className="text-lg font-bold text-slate-800">{value}</p>
                  <p className="text-xs text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold">Skills</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(profile?.skills || []).map((skill) => {
                const match = job.skills.some((s) => s.toLowerCase() === skill.toLowerCase());
                return (
                  <span key={skill} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${match ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {skill}
                  </span>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-slate-400">Green skills match this job's requirements.</p>
          </div>

          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><GraduationCap className="h-5 w-5 text-brand-500" /> Education</h2>
            {profile?.education?.length ? (
              <div className="mt-4 space-y-3">
                {profile.education.map((item) => (
                  <div key={item._id} className="border-l-2 border-brand-200 pl-4">
                    <p className="font-semibold text-slate-800">{item.degree} {item.field && `· ${item.field}`}</p>
                    <p className="text-sm text-slate-500">{item.institution}</p>
                    <p className="text-xs text-slate-400">{item.startYear} - {item.endYear} {item.grade && `· ${item.grade}`}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">Not provided</p>
            )}
            <h2 className="mt-8 flex items-center gap-2 text-lg font-semibold"><Briefcase className="h-5 w-5 text-brand-500" /> Experience</h2>
            {profile?.experience?.length ? (
              <div className="mt-4 space-y-3">
                {profile.experience.map((item) => (
                  <div key={item._id} className="border-l-2 border-brand-200 pl-4">
                    <p className="font-semibold text-slate-800">{item.title}</p>
                    <p className="text-sm text-slate-500">{item.company}</p>
                    <p className="text-xs text-slate-400">{item.startDate} - {item.endDate}</p>
                    {item.description && <p className="mt-1 text-sm text-slate-600">{item.description}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">No experience listed</p>
            )}
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold">Cover letter</h2>
            <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">{application.coverLetter || "No cover letter provided."}</p>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <p className="text-xs text-slate-400">Applied for</p>
            <p className="font-semibold text-slate-800">{job.title}</p>
            <p className="text-xs text-slate-500">on {formatDate(application.appliedAt)}</p>
            <div className="mt-3"><StatusBadge status={application.status} /></div>
            <a href={fileUrl(application.resumeSnapshot.url)} target="_blank" rel="noreferrer" className="btn-outline mt-4 w-full">
              <FileText className="h-4 w-4" /> View resume
            </a>
            {links.length > 0 && (
              <div className="mt-4 flex flex-col gap-2">
                {links.map((link) => (
                  <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-brand-600 hover:underline">
                    <link.icon className="h-4 w-4" /> {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">Update application</h3>
            <label className="label mt-4">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {STATUSES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStatus(item)}
                  className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                    status === item ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="label mt-4">Private recruiter notes</label>
            <textarea rows={4} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Interview feedback, next steps..." />
            <button onClick={save} className="btn-primary mt-4 w-full" disabled={saving}>
              <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save changes"}
            </button>
            <p className="mt-2 text-center text-xs text-slate-400">The candidate is notified when status changes.</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ApplicantDetail;
