import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Building2, Briefcase, FileText, ShieldAlert, Flag, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, STATUSES, JOB_TYPES } from "../../utils/helpers";

const statusColors = {
  Applied: "bg-sky-500",
  Shortlisted: "bg-amber-500",
  Interview: "bg-violet-500",
  Selected: "bg-emerald-500",
  Rejected: "bg-rose-500",
};

const typeColors = {
  "Full-time": "bg-brand-500",
  Internship: "bg-cyan-500",
  "Part-time": "bg-amber-500",
  Contract: "bg-rose-500",
};

const Breakdown = ({ title, items, keys, colors }) => {
  const total = items.reduce((sum, item) => sum + item.count, 0) || 1;
  const countOf = (key) => items.find((item) => item._id === key)?.count || 0;

  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-100">
        {keys.map((key) => (
          <div key={key} className={colors[key]} style={{ width: `${(countOf(key) / total) * 100}%` }} />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {keys.map((key) => (
          <div key={key} className="flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${colors[key]}`} />
            <span className="text-slate-600">{key}</span>
            <span className="ml-auto font-semibold text-slate-800">{countOf(key)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then((res) => setData(res.data));
  }, []);

  if (!data) return <Loader text="Loading platform stats..." />;

  const { stats } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Overview</h1>
        <p className="mt-1 text-sm text-slate-500">Monitor users, companies, job listings and reports across CareerOrbit.</p>
      </div>

      {(stats.pendingCompanies > 0 || stats.openReports > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {stats.pendingCompanies > 0 && (
            <Link to="/admin/companies" className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 hover:border-amber-300">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
              <p className="flex-1 text-sm text-amber-800"><b>{stats.pendingCompanies}</b> companies waiting for verification</p>
              <ArrowRight className="h-4 w-4 text-amber-600" />
            </Link>
          )}
          {stats.openReports > 0 && (
            <Link to="/admin/reports" className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 hover:border-rose-300">
              <Flag className="h-5 w-5 text-rose-600" />
              <p className="flex-1 text-sm text-rose-800"><b>{stats.openReports}</b> reported listings need review</p>
              <ArrowRight className="h-4 w-4 text-rose-600" />
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="Candidates" value={stats.candidates} />
        <StatCard icon={Building2} label="Recruiters" value={stats.employers} tone="cyan" hint={`${stats.companies} companies`} />
        <StatCard icon={Briefcase} label="Job listings" value={stats.jobs} tone="violet" hint={`${stats.openJobs} currently open`} />
        <StatCard icon={FileText} label="Applications" value={stats.applications} tone="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Breakdown title="Applications by status" items={data.statusBreakdown} keys={STATUSES} colors={statusColors} />
        <Breakdown title="Jobs by type" items={data.typeBreakdown} keys={JOB_TYPES} colors={typeColors} />
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Newest users</h2>
          <Link to="/admin/users" className="text-sm font-semibold text-brand-600">Manage users</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-sm">
            <tbody className="divide-y divide-slate-100">
              {data.recentUsers.map((user) => (
                <tr key={user._id}>
                  <td className="py-3 font-semibold text-slate-800">{user.name}</td>
                  <td className="py-3 text-slate-500">{user.email}</td>
                  <td className="py-3 capitalize text-slate-600">{user.role}</td>
                  <td className="py-3"><StatusBadge status={user.isActive ? "active" : "inactive"} /></td>
                  <td className="py-3 text-right text-slate-400">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
