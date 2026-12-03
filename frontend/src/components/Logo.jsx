import { Link } from "react-router-dom";

const Logo = ({ light = false }) => (
  <Link to="/" className="flex items-center gap-2.5">
    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-ink">
      <span className="absolute h-6 w-8 -rotate-[30deg] rounded-full border-2 border-orbit/80" />
      <span className="h-3 w-3 rounded-full bg-brand-500" />
      <span className="absolute right-1 top-1.5 h-1.5 w-1.5 rounded-full bg-orbit" />
    </span>
    <span className={`font-display text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
      Career<span className="text-brand-500">Orbit</span>
    </span>
  </Link>
);

export default Logo;
