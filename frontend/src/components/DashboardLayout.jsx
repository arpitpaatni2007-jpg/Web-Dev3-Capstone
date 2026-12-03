import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  FileText,
  Search,
  Bell,
  Settings,
  LogOut,
  Building2,
  Briefcase,
  PlusCircle,
  Users,
  Flag,
  Menu,
  X,
  Globe,
} from "lucide-react";
import Logo from "./Logo";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/helpers";

const menus = {
  candidate: [
    { to: "/candidate/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/candidate/profile", label: "My Profile", icon: UserRound },
    { to: "/candidate/applications", label: "My Applications", icon: FileText },
    { to: "/jobs", label: "Browse Jobs", icon: Search },
  ],
  employer: [
    { to: "/employer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/employer/company", label: "Company Profile", icon: Building2 },
    { to: "/employer/jobs", label: "My Job Posts", icon: Briefcase },
    { to: "/employer/jobs/new", label: "Post a Job", icon: PlusCircle },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/companies", label: "Companies", icon: Building2 },
    { to: "/admin/jobs", label: "Job Listings", icon: Briefcase },
    { to: "/admin/reports", label: "Reports", icon: Flag },
  ],
};

const roleLabel = { candidate: "Candidate", employer: "Recruiter", admin: "Administrator" };

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
    api
      .get("/notifications")
      .then((res) => setUnread(res.data.unread))
      .catch(() => setUnread(0));
  }, [location.pathname]);

  const handleLogout = async () => {
    navigate("/login", { replace: true });
    await logout();
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
      isActive ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
    }`;

  const items = menus[user.role] || [];

  const sidebar = (
    <aside className="flex h-full w-64 flex-col bg-ink px-4 py-5">
      <div className="flex items-center justify-between px-2">
        <Logo light />
        <button className="text-slate-400 lg:hidden" onClick={() => setOpen(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {roleLabel[user.role]} Menu
      </p>
      <nav className="mt-2 flex flex-col gap-1">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end className={linkClass}>
            <item.icon className="h-[18px] w-[18px]" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Account</p>
      <nav className="mt-2 flex flex-col gap-1">
        <NavLink to="/notifications" className={linkClass}>
          <Bell className="h-[18px] w-[18px]" />
          Notifications
          {unread > 0 && (
            <span className="ml-auto rounded-full bg-orbit px-2 py-0.5 text-[11px] font-bold text-ink">{unread}</span>
          )}
        </NavLink>
        <NavLink to="/settings" className={linkClass}>
          <Settings className="h-[18px] w-[18px]" />
          Settings
        </NavLink>
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white">
          <Globe className="h-[18px] w-[18px]" />
          Visit Website
        </Link>
      </nav>
      <div className="mt-auto rounded-2xl bg-white/5 p-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-sm font-medium text-white hover:bg-white/15">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fade-in">{sidebar}</div>
          <div className="flex-1 bg-ink/50" onClick={() => setOpen(false)} />
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button className="btn-ghost px-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs text-slate-400">Welcome back,</p>
              <p className="text-sm font-semibold text-slate-800">{user.name.split(" ")[0]} 👋</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 sm:inline">
              {roleLabel[user.role]}
            </span>
            <Link to="/notifications" className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />}
            </Link>
          </div>
        </header>
        <main className="fade-in px-4 py-6 sm:px-6 lg:px-8 lg:py-8" key={location.pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
