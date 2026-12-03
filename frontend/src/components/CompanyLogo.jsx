import { useState } from "react";
import { initials } from "../utils/helpers";

const colors = ["bg-brand-600", "bg-cyan-600", "bg-emerald-600", "bg-amber-500", "bg-rose-500", "bg-indigo-600"];

const CompanyLogo = ({ company, size = "h-12 w-12 text-base" }) => {
  const [failed, setFailed] = useState(false);
  const name = company?.name || "Company";
  const color = colors[name.length % colors.length];

  if (company?.logo && !failed) {
    return (
      <img
        src={company.logo}
        alt={name}
        onError={() => setFailed(true)}
        className={`${size} shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1`}
      />
    );
  }

  return (
    <span className={`${size} ${color} flex shrink-0 items-center justify-center rounded-xl font-display font-bold text-white`}>
      {initials(name)}
    </span>
  );
};

export default CompanyLogo;
