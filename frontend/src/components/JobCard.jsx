import { Link } from "react-router-dom";
import { MapPin, Briefcase, Wallet, Clock, BadgeCheck } from "lucide-react";
import CompanyLogo from "./CompanyLogo";
import { daysLeft, timeAgo } from "../utils/helpers";

const typeColors = {
  Internship: "bg-cyan-50 text-cyan-700",
  "Full-time": "bg-brand-50 text-brand-700",
  "Part-time": "bg-amber-50 text-amber-700",
  Contract: "bg-rose-50 text-rose-700",
};

const JobCard = ({ job }) => {
  const left = daysLeft(job.deadline);

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-600/5"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo company={job.company} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold group-hover:text-brand-700">{job.title}</h3>
          <p className="flex items-center gap-1 text-sm text-slate-500">
            {job.company?.name}
            {job.company?.verificationStatus === "verified" && <BadgeCheck className="h-4 w-4 text-brand-500" />}
          </p>
        </div>
        <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${typeColors[job.type]}`}>{job.type}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
        <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{job.workMode}</span>
        <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5" />{job.salary}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.skills.slice(0, 4).map((skill) => (
          <span key={skill} className="chip">{skill}</span>
        ))}
        {job.skills.length > 4 && <span className="chip">+{job.skills.length - 4}</span>}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-5 text-xs">
        <span className="text-slate-400">Posted {timeAgo(job.createdAt)}</span>
        <span className={`flex items-center gap-1 font-medium ${left <= 7 ? "text-rose-600" : "text-slate-500"}`}>
          <Clock className="h-3.5 w-3.5" />
          {left > 0 ? `${left} days left` : "Closed"}
        </span>
      </div>
    </Link>
  );
};

export default JobCard;
