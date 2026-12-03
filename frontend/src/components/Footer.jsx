import { Link } from "react-router-dom";
import Logo from "./Logo";

const Footer = () => (
  <footer className="bg-ink text-slate-400">
    <div className="container-app grid gap-10 py-14 md:grid-cols-4">
      <div className="md:col-span-2">
        <Logo light />
        <p className="mt-4 max-w-sm text-sm leading-relaxed">
          CareerOrbit connects students and fresh graduates with verified recruiters. Build your profile, check your
          eligibility and track every application in one place.
        </p>
      </div>
      <div>
        <h4 className="mb-3 text-sm font-semibold text-white">For Candidates</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/jobs" className="hover:text-white">Browse jobs</Link></li>
          <li><Link to="/jobs?type=Internship" className="hover:text-white">Internships</Link></li>
          <li><Link to="/register" className="hover:text-white">Create profile</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="mb-3 text-sm font-semibold text-white">For Recruiters</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/register?role=employer" className="hover:text-white">Post a job</Link></li>
          <li><Link to="/companies" className="hover:text-white">Companies</Link></li>
          <li><Link to="/login" className="hover:text-white">Recruiter login</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10 py-5 text-center text-xs">
      © {new Date().getFullYear()} CareerOrbit · MERN Capstone Project
    </div>
  </footer>
);

export default Footer;
