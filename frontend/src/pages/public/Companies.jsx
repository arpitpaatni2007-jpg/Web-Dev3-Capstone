import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, MapPin, Building2 } from "lucide-react";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";
import CompanyLogo from "../../components/CompanyLogo";

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/companies").then((res) => setCompanies(res.data.companies)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-ink">
        <div className="container-app py-12">
          <h1 className="text-3xl font-bold text-white">Verified companies</h1>
          <p className="mt-1 text-slate-400">Every company below has been reviewed and verified by the CareerOrbit admin team.</p>
        </div>
      </section>
      <div className="container-app py-10">
        {loading ? (
          <Loader />
        ) : companies.length === 0 ? (
          <EmptyState icon={Building2} title="No verified companies yet" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <Link key={company._id} to={`/companies/${company._id}`} className="card p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg">
                <div className="flex items-center gap-3">
                  <CompanyLogo company={company} size="h-14 w-14 text-lg" />
                  <div>
                    <h3 className="flex items-center gap-1 font-semibold">
                      {company.name} <BadgeCheck className="h-4 w-4 text-brand-500" />
                    </h3>
                    <p className="text-sm text-slate-500">{company.industry}</p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-3 text-sm text-slate-600">{company.description}</p>
                <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{company.location || "India"}</span>
                  {company.size && <span>{company.size} employees</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Companies;
