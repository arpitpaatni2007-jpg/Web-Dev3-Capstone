const styles = {
  Applied: "bg-sky-50 text-sky-700 ring-sky-200",
  Shortlisted: "bg-amber-50 text-amber-700 ring-amber-200",
  Interview: "bg-violet-50 text-violet-700 ring-violet-200",
  Selected: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  open: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  closed: "bg-slate-100 text-slate-600 ring-slate-200",
  verified: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  resolved: "bg-slate-100 text-slate-600 ring-slate-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-rose-50 text-rose-700 ring-rose-200",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${
      styles[status] || "bg-slate-100 text-slate-600 ring-slate-200"
    }`}
  >
    {status}
  </span>
);

export default StatusBadge;
