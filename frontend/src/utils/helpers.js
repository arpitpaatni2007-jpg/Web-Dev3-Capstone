import { API_URL } from "../api/axios";

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";

export const daysLeft = (date) => Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
};

export const fileUrl = (path) => (path ? `${API_URL}${path}` : "");

export const initials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const dashboardPath = (role) => `/${role}/dashboard`;

export const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Contract"];
export const WORK_MODES = ["On-site", "Remote", "Hybrid"];
export const STATUSES = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
