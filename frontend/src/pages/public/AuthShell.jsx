import Logo from '../../components/Logo';

const AuthShell = ({ title, subtitle, children }) => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <div className="relative hidden overflow-hidden bg-ink p-12 lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[480px] w-[480px] rounded-full border border-dashed border-white/10" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-[320px] w-[320px] rounded-full border border-dashed border-white/10" />
      <div className="pointer-events-none absolute right-10 top-24 h-64 w-64 rounded-full bg-orbit/30 blur-3xl" />
      <Logo light />
      <div className="relative">
        <h2 className="max-w-md text-4xl font-bold leading-tight text-white">Every application, tracked from Applied to Selected.</h2>
        <p className="mt-4 max-w-md text-white/65">
          Students build one profile and apply anywhere. Recruiters post openings and move candidates through each stage.
        </p>
      </div>
      <p className="relative text-sm text-white/40">CareerOrbit job and internship portal</p>
    </div>
    <div className="flex items-center justify-center px-4 py-10 sm:px-8">
      <div className="w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-slate">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  </div>
);

export default AuthShell;
