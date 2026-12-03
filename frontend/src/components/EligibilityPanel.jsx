import { CheckCircle2, XCircle, Target } from 'lucide-react';

const EligibilityPanel = ({ result }) => {
  if (!result) return null;
  const color = result.score >= 75 ? 'text-success' : result.score >= 50 ? 'text-amber-600' : 'text-danger';
  const ring = result.score >= 75 ? '#14a37f' : result.score >= 50 ? '#f59e0b' : '#e5484d';

  return (
    <div className="card p-6">
      <div className="flex items-center gap-4">
        <div
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(${ring} ${result.score * 3.6}deg, #e3e8f2 0deg)` }}
        >
          <div className="flex h-[66px] w-[66px] items-center justify-center rounded-full bg-white">
            <span className={`font-display text-xl font-bold ${color}`}>{result.score}%</span>
          </div>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Target className="h-5 w-5 text-orbit" /> Eligibility check
          </h3>
          <p className={`text-sm font-semibold ${color}`}>
            {result.eligible ? 'You meet all requirements' : 'Some requirements are not met yet'}
          </p>
        </div>
      </div>
      <ul className="mt-5 space-y-3">
        {result.checks.map((c) => (
          <li key={c.label} className="flex items-start gap-3">
            {c.passed ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
            )}
            <div>
              <p className="text-sm font-semibold">{c.label}</p>
              <p className="text-sm text-slate">{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      {result.missingSkills.length > 0 && (
        <div className="mt-5 rounded-xl bg-comet-light p-4">
          <p className="text-sm font-semibold text-amber-800">Skills to add or learn</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {result.missingSkills.map((s) => (
              <span key={s} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-amber-800">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EligibilityPanel;
