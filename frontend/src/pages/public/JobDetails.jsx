import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MapPin,
  Briefcase,
  Wallet,
  CalendarClock,
  Users,
  GraduationCap,
  BadgeCheck,
  Globe,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Flag,
  FileText,
  Upload,
  Pencil,
} from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import CompanyLogo from "../../components/CompanyLogo";
import Modal from "../../components/Modal";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { daysLeft, formatDate, timeAgo } from "../../utils/helpers";

const EligibilityPanel = ({ data }) => {
  const { result } = data;
  const color = result.eligible ? "text-emerald-600" : result.score >= 50 ? "text-amber-600" : "text-rose-600";
  const ring = result.eligible ? "#10b981" : result.score >= 50 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="card p-5">
      <h3 className="font-semibold">Eligibility checker</h3>
      <p className="text-xs text-slate-500">Based on your profile and this job's requirements</p>
      <div className="mt-4 flex items-center gap-4">
        <div
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(${ring} ${result.score * 3.6}deg, #f1f5f9 0deg)` }}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white">
            <span className={`text-lg font-bold ${color}`}>{result.score}%</span>
          </div>
        </div>
        <div>
          <p className={`font-semibold ${color}`}>{result.eligible ? "You are eligible!" : "Partially eligible"}</p>
          <p className="text-xs text-slate-500">Skill match: {result.skillScore}%</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2.5">
        {result.checks.map((check) => (
          <li key={check.label} className="flex items-start gap-2 text-sm">
            {check.passed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            )}
            <span>
              <span className="font-medium text-slate-700">{check.label}</span>
              <span className="block text-xs text-slate-400">{check.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      {result.missingSkills.length > 0 && (
        <div className="mt-4 rounded-xl bg-amber-50 p-3">
          <p className="text-xs font-semibold text-amber-800">Skills to learn</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {result.missingSkills.map((skill) => (
              <span key={skill} className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-amber-700">{skill}</span>
            ))}
          </div>
        </div>
      )}
      <Link to="/candidate/profile" className="mt-4 block text-center text-xs font-semibold text-brand-600 hover:text-brand-700">
        Improve my profile →
      </Link>
    </div>
  );
};

const JobDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicantCount, setApplicantCount] = useState(0);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isCandidate = user?.role === "candidate";

  useEffect(() => {
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then((res) => {
        setJob(res.data.job);
        setApplicantCount(res.data.applicantCount);
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (isCandidate) {
      api.get(`/jobs/${id}/eligibility`).then((res) => setEligibility(res.data)).catch(() => setEligibility(null));
    }
  }, [id, isCandidate]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (coverLetter.trim().length < 20) {
      showToast("Cover letter should be at least 20 characters", "error");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("coverLetter", coverLetter);
      if (resumeFile) formData.append("resume", resumeFile);
      await api.post(`/applications/job/${id}`, formData);
      showToast("Application submitted successfully!");
      setApplyOpen(false);
      setEligibility((prev) => ({ ...prev, alreadyApplied: true }));
      setApplicantCount((count) => count + 1);
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return showToast("Please enter a reason", "error");
    setSubmitting(true);
    try {
      const res = await api.post(`/jobs/${id}/report`, { reason });
      showToast(res.data.message);
      setReportOpen(false);
      setReason("");
    } catch (err) {
      showToast(getError(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading job details..." />;
  if (error || !job)
    return (
      <div className="container-app py-16">
        <EmptyState title="Job not found" message={error} action={<Link to="/jobs" className="btn-primary">Browse jobs</Link>} />
      </div>
    );

  const left = daysLeft(job.deadline);
  const isOpen = job.status === "open" && left > 0;
  const isOwner = user && job.postedBy === user._id;
  const hasResume = eligibility?.result?.checks.find((c) => c.label === "Resume uploaded")?.passed;

  const facts = [
    { icon: Briefcase, label: "Job type", value: `${job.type} · ${job.workMode}` },
    { icon: MapPin, label: "Location", value: job.location },
    { icon: Wallet, label: job.type === "Internship" ? "Stipend" : "Salary", value: job.salary },
    { icon: CalendarClock, label: "Apply before", value: formatDate(job.deadline) },
    { icon: Users, label: "Openings", value: `${job.openings} · ${applicantCount} applied` },
    { icon: GraduationCap, label: "Experience", value: job.minExperience ? `${job.minExperience}+ years` : "Freshers welcome" },
  ];

  return (
    <div className="container-app py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 px-2">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-ink via-brand-800 to-brand-600" />
            <div className="px-6 pb-6">
              <div className="-mt-10 inline-block rounded-2xl bg-white p-1.5 shadow-md">
                <CompanyLogo company={job.company} size="h-16 w-16 text-xl" />
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold">{job.title}</h1>
                  <Link to={`/companies/${job.company._id}`} className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
                    {job.company.name}
                    {job.company.verificationStatus === "verified" && <BadgeCheck className="h-4 w-4" />}
                  </Link>
                </div>
                <span className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${isOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                  {isOpen ? `${left} days left` : "Applications closed"}
                </span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <fact.icon className="h-5 w-5 text-brand-500" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">{fact.label}</p>
                      <p className="truncate text-sm font-semibold text-slate-700">{fact.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold">Job description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">{job.description}</p>
            <h2 className="mt-8 text-lg font-semibold">Required skills</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span key={skill} className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700">{skill}</span>
              ))}
            </div>
            <h2 className="mt-8 text-lg font-semibold">Eligibility</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {job.eligibility && <li>• {job.eligibility}</li>}
              <li>• Minimum CGPA: {job.minCgpa || "No requirement"}</li>
              <li>• Minimum experience: {job.minExperience ? `${job.minExperience} year(s)` : "None (freshers can apply)"}</li>
            </ul>
            <p className="mt-6 text-xs text-slate-400">Posted {timeAgo(job.createdAt)}</p>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold">About {job.company.name}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{job.company.description || "No description provided."}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
              {job.company.industry && <span>{job.company.industry}</span>}
              {job.company.size && <span>{job.company.size} employees</span>}
              {job.company.website && (
                <a href={job.company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-brand-600 hover:underline">
                  <Globe className="h-4 w-4" /> Website
                </a>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            {!user && (
              <>
                <h3 className="font-semibold">Interested in this role?</h3>
                <p className="mt-1 text-sm text-slate-500">Log in as a candidate to check eligibility and apply.</p>
                <Link to="/login" state={{ from: `/jobs/${id}` }} className="btn-primary mt-4 w-full">Login to apply</Link>
                <Link to="/register" className="btn-outline mt-2 w-full">Create free account</Link>
              </>
            )}
            {isCandidate &&
              (eligibility?.alreadyApplied ? (
                <div className="text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                  <h3 className="mt-2 font-semibold">You have applied</h3>
                  <p className="mt-1 text-sm text-slate-500">Track the status in your applications.</p>
                  <Link to="/candidate/applications" className="btn-outline mt-4 w-full">View my applications</Link>
                </div>
              ) : (
                <>
                  <h3 className="font-semibold">Ready to apply?</h3>
                  <p className="mt-1 text-sm text-slate-500">Send your resume and a short cover letter to the recruiter.</p>
                  <button onClick={() => setApplyOpen(true)} disabled={!isOpen} className="btn-primary mt-4 w-full">
                    {isOpen ? "Apply now" : "Applications closed"}
                  </button>
                </>
              ))}
            {user && !isCandidate && (
              <>
                <h3 className="font-semibold">{isOwner ? "This is your listing" : "Recruiter / Admin view"}</h3>
                <p className="mt-1 text-sm text-slate-500">Only candidate accounts can apply for jobs.</p>
                {isOwner && (
                  <div className="mt-4 flex flex-col gap-2">
                    <Link to={`/employer/jobs/${id}/applicants`} className="btn-primary w-full"><Users className="h-4 w-4" /> View applicants</Link>
                    <Link to={`/employer/jobs/${id}/edit`} className="btn-outline w-full"><Pencil className="h-4 w-4" /> Edit job</Link>
                  </div>
                )}
              </>
            )}
          </div>

          {isCandidate && eligibility && <EligibilityPanel data={eligibility} />}

          {isCandidate && (
            <button onClick={() => setReportOpen(true)} className="flex w-full items-center justify-center gap-2 text-xs font-medium text-slate-400 hover:text-rose-600">
              <Flag className="h-3.5 w-3.5" /> Report this listing
            </button>
          )}
        </aside>
      </div>

      <Modal open={applyOpen} title={`Apply for ${job.title}`} onClose={() => setApplyOpen(false)}>
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="label">Resume</label>
            <div className="rounded-xl border border-slate-200 p-3">
              {hasResume && !resumeFile ? (
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <FileText className="h-4 w-4 text-brand-500" /> Your profile resume will be attached
                </p>
              ) : (
                !resumeFile && <p className="text-sm text-rose-600">No resume in profile. Please upload a PDF.</p>
              )}
              {resumeFile && (
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <FileText className="h-4 w-4 text-brand-500" /> {resumeFile.name}
                </p>
              )}
              <label className="btn-outline btn-sm mt-3 cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> {resumeFile || hasResume ? "Use a different PDF" : "Upload PDF"}
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file && file.type !== "application/pdf") return showToast("Only PDF files allowed", "error");
                    if (file && file.size > 2 * 1024 * 1024) return showToast("File must be under 2 MB", "error");
                    setResumeFile(file || null);
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="label">Cover letter</label>
            <textarea
              rows={7}
              className="input"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Tell the recruiter why you are a great fit for this role..."
              maxLength={2000}
            />
            <p className="mt-1 text-right text-xs text-slate-400">{coverLetter.length}/2000</p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setApplyOpen(false)} className="btn-outline">Cancel</button>
            <button className="btn-primary" disabled={submitting || (!hasResume && !resumeFile)}>
              {submitting ? "Submitting..." : "Submit application"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={reportOpen} title="Report this listing" onClose={() => setReportOpen(false)} size="max-w-md">
        <form onSubmit={handleReport} className="space-y-4">
          <p className="text-sm text-slate-500">Tell the admin team what is wrong with this job post.</p>
          <textarea rows={4} className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Misleading salary, fake company..." maxLength={500} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="btn-outline">Cancel</button>
            <button className="btn-danger" disabled={submitting}>Submit report</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default JobDetails;
