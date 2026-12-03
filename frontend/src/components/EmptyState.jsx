import { Inbox } from "lucide-react";

const EmptyState = ({ title = "Nothing here yet", message = "", action = null, icon: Icon = Inbox }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
      <Icon className="h-7 w-7" />
    </span>
    <h3 className="text-base font-semibold">{title}</h3>
    {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
