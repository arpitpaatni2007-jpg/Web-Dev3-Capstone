# CareerOrbit – Job & Internship Portal

A full-stack MERN web application connecting **Candidates**, **Employers**, and **Administrators** in a role-based hiring workflow.

## Live Deployment
- **Frontend (Vercel):** https://web-dev3-capstone.vercel.app
- **Backend API (Render):** https://web-dev3-capstone.onrender.com
- **API Health Check:** https://web-dev3-capstone.onrender.com/api/health *(open first to wake the Render free-tier instance)*

## Demo Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@careerorbit.com` | `Admin@123` |
| **Employer** | `hr@technova.com` | `Employer@123` |
| **Candidate** | `arpit@student.com` | `Student@123` |

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs, Multer
- **Database:** MongoDB Atlas & Mongoose ODM

## Core Features
- **Candidates:** Structured profile builder, PDF resume upload (2 MB limit), multi-filter job search, automated eligibility scoring, one-click apply with frozen resume snapshots, and real-time application status tracking.
- **Employers:** Company verification workflow, job CRUD with custom CGPA/experience/skill criteria, applicant review with skill-match percentages, status pipeline updates, and private recruiter notes.
- **Admins:** Platform analytics dashboard, company verification approval/rejection, user account management, and reported listing moderation.

## Local Setup
1. Clone the repository and install dependencies in both `/backend` and `/frontend`.
2. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`, then fill in your values.
3. Run `npm run seed` inside `/backend` to populate demo data, then start both servers with `npm run dev`.

## UI Preview
| View | Preview |
| :--- | :--- |
| **Landing & Job Search** | ![Home](docs/screenshots/home.png) |
| **Job Details & Eligibility** | ![Eligibility](docs/screenshots/job-details-eligibility.png) |
| **Candidate Applications** | ![Applications](docs/screenshots/my-applications.png) |
| **Employer Dashboard** | ![Recruiter](docs/screenshots/recruiter-dashboard.png) |
| **Admin Dashboard** | ![Admin](docs/screenshots/admin-dashboard.png) |
- **Capstone Report (PDF):** [View Final Report](docs/CareerOrbit_Capstone_Report.pdf)
- **Full-Stack Walkthrough (YouTube):** [Watch Project Demo](https://www.youtube.com/watch?v=8AYrPWe93YU)
