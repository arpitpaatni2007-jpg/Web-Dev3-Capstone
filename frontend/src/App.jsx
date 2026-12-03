import { Routes, Route } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import DashboardLayout from "./components/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/public/Home";
import Jobs from "./pages/public/Jobs";
import JobDetails from "./pages/public/JobDetails";
import Companies from "./pages/public/Companies";
import CompanyDetails from "./pages/public/CompanyDetails";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import ForgotPassword from "./pages/public/ForgotPassword";
import ResetPassword from "./pages/public/ResetPassword";
import NotFound from "./pages/public/NotFound";

import Notifications from "./pages/shared/Notifications";
import Settings from "./pages/shared/Settings";

import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import CandidateProfile from "./pages/candidate/CandidateProfile";
import MyApplications from "./pages/candidate/MyApplications";

import EmployerDashboard from "./pages/employer/EmployerDashboard";
import CompanyProfile from "./pages/employer/CompanyProfile";
import MyJobs from "./pages/employer/MyJobs";
import JobForm from "./pages/employer/JobForm";
import Applicants from "./pages/employer/Applicants";
import ApplicantDetail from "./pages/employer/ApplicantDetail";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageCompanies from "./pages/admin/ManageCompanies";
import ManageJobs from "./pages/admin/ManageJobs";
import Reports from "./pages/admin/Reports";

const App = () => (
  <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/jobs/:id" element={<JobDetails />} />
      <Route path="/companies" element={<Companies />} />
      <Route path="/companies/:id" element={<CompanyDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
    </Route>

    <Route element={<ProtectedRoute />}>
      <Route element={<DashboardLayout />}>
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Route>

    <Route element={<ProtectedRoute roles={["candidate"]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
        <Route path="/candidate/profile" element={<CandidateProfile />} />
        <Route path="/candidate/applications" element={<MyApplications />} />
      </Route>
    </Route>

    <Route element={<ProtectedRoute roles={["employer"]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/employer/dashboard" element={<EmployerDashboard />} />
        <Route path="/employer/company" element={<CompanyProfile />} />
        <Route path="/employer/jobs" element={<MyJobs />} />
        <Route path="/employer/jobs/new" element={<JobForm />} />
        <Route path="/employer/jobs/:id/edit" element={<JobForm />} />
        <Route path="/employer/jobs/:id/applicants" element={<Applicants />} />
        <Route path="/employer/applications/:id" element={<ApplicantDetail />} />
      </Route>
    </Route>

    <Route element={<ProtectedRoute roles={["admin"]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/companies" element={<ManageCompanies />} />
        <Route path="/admin/jobs" element={<ManageJobs />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/jobs/:id/edit" element={<JobForm />} />
      </Route>
    </Route>

    <Route element={<PublicLayout />}>
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;
