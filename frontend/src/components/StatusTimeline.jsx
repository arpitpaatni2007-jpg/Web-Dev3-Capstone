import { Check, X } from 'lucide-react';
import { formatDate } from '../utils/helpers';

const flow = ['Applied', 'Shortlisted', 'Interview', 'Selected'];

const StatusTimeline = ({ application }) => {
  const rejected = application.status === 'Rejected';
  const reachedIndex = flow.indexOf(application.status);
  const historyDate = (status) => application.statusHistory?.filter((h) => h.status === status).pop()?.changedAt;

  const steps = rejected ? [...flow.filter((s) => historyDate(s)), 'Rejected'] : flow;

  return (
    <ol className="flex flex-wrap items-start gap-y-3">
      {steps.map((step, i) => {
        const done = rejected ? true : i <= reachedIndex;
        const isReject = step === 'Rejected';
        return (
          <li key={step} className="flex items-start">
            <div className="flex w-20 flex-col items-center text-center sm:w-24">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                  isReject ? 'border-danger bg-danger text-white' : done ? 'border-orbit bg-orbit text-white' : 'border-line bg-white text-slate'
                }`}
              >
                {isReject ? <X className="h-4 w-4" /> : done ? <Check className="h-4 w-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
              </span>
              <span className={`mt-1.5 text-xs font-semibold ${done ? 'text-ink' : 'text-slate'}`}>{step}</span>
              <span className="text-[11px] text-slate">{historyDate(step) ? formatDate(historyDate(step)) : ''}</span>
            </div>
            {i < steps.length - 1 && <span className={`mt-4 h-0.5 w-4 sm:w-8 ${done && (rejected || i < reachedIndex) ? 'bg-orbit' : 'bg-line'}`} />}
          </li>
        );
      })}
    </ol>
  );
};

export default StatusTimeline;
