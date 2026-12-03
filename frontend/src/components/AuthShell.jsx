import { CheckCircle2 } from "lucide-react";

const points = [
  "Verified companies and real openings",
  "Instant eligibility check for every job",
  "Track applications from Applied to Selected",
];

const AuthShell = ({ title, subtitle, children }) => (
  <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
    <div className="relative hidden overflow-hidden bg-ink lg:block">
      <div className="grid-glow absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2">
        <div className="orbit-ring orbit-spin inset-0">
          <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orbit shadow-[0_0_20px_4px_rgba(34,211,238,0.6)]" />
        </div>
        <div className="orbit-ring orbit-spin-reverse inset-[90px]">
          <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-brand-400" />
        </div>
        <div className="absolute inset-[200px] rounded-full bg-brand-600/40 blur-3xl" />
      </div>
      <div className="relative flex h-full flex-col justify-end p-12">
        <h2 className="text-3xl font-bold text-white">Your next opportunity is one orbit away.</h2>
        <ul className="mt-6 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="h-5 w-5 text-orbit" /> {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
    <div className="flex items-center justify-center px-4 py-12">
      <div className="fade-in w-full max-w-md">
        <h1 className="text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  </div>
);

export default AuthShell;
