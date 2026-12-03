import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, Globe, MapPin, Users, Briefcase } from "lucide-react";
import api, { getError } from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import CompanyLogo from "../../components/CompanyLogo";
import JobCard from "../../components/JobCard";

const CompanyDetails = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/companies/${id}`).then((res) => setData(res.data)).catch((err) => setError(getError(err)));
  }, [id]);

  if (error) return <div className="container-app py-16"><EmptyState title="Company not found" message={error} /></div>;
  if (!data) return <Loader />;

  const { company, jobs } = data;

  return (
    <div>
      <section className="bg-gradient-to-r from-ink via-brand-900 to-brand-700">
        <div className="container-app flex flex-col gap-5 py-12 sm:flex-row sm:items-center">
          <div className="rounded-2xl bg-white p-2">
            <CompanyLogo company={company} size="h-20 w-20 text-2xl" />
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold text-white">
              {company.name}
              {company.verificationStatus === "verified" && <BadgeCheck className="h-7 w-7 text-orbit" />}
            </h1>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-300">
              {company.industry && <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{company.industry}</span>}
              {company.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{company.location}</span>}
              {company.size && <span className="flex items-center gap-1"><Users className="h-4 w-4" />{company.size} employees</span>}
              {company.website && (
                <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white">
                  <Globe className="h-4 w-4" />Website
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="container-app grid gap-6 py-10 lg:grid-cols-[1fr_2fr]">
        <div className="card h-fit p-6">
          <h2 className="text-lg font-semibold">About</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{company.description || "No description yet."}</p>
          {company.recruiterName && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-400">Recruiter</p>
              <p className="font-semibold text-slate-700">{company.recruiterName}</p>
              <p className="text-sm text-slate-500">{company.recruiterDesignation}</p>
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-4 text-lg font-semibold">Open positions ({jobs.length})</h2>
          {jobs.length === 0 ? (
            <EmptyState title="No open positions" message="Check back later for new openings." action={<Link to="/jobs" className="btn-primary">Browse other jobs</Link>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {jobs.map((job) => (
                <JobCard key={job._id} job={{ ...job, company }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyDetails;
