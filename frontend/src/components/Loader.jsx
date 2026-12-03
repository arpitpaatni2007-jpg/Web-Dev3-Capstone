const Loader = ({ text = "Loading...", full = false }) => (
  <div className={`flex flex-col items-center justify-center gap-3 py-16 ${full ? "min-h-screen" : ""}`}>
    <div className="relative h-10 w-10">
      <span className="absolute inset-0 rounded-full border-4 border-brand-100" />
      <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand-600" />
    </div>
    <p className="text-sm text-slate-500">{text}</p>
  </div>
);

export default Loader;
