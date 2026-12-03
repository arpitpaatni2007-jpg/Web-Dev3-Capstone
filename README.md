# CareerOrbit – Job & Internship Portal (MERN Capstone)

CareerOrbit is a full-stack recruitment platform that connects **students/candidates** with **employers/recruiters**, moderated by an **admin**. It is built for **Project 4 – Job & Internship Portal** of the Capstone Project Handbook.

**Tech stack:** React.js (Vite) · Tailwind CSS · Node.js · Express.js · MongoDB · Mongoose · JWT · bcrypt · Multer

---

## 1. Features at a glance

| Role | What they can do |
|------|------------------|
| **Candidate / Student** | Register & login · build profile (education, skills, experience, CGPA, portfolio/GitHub/LinkedIn) · upload resume PDF · search & filter jobs · **eligibility checker** · apply with resume + cover letter (duplicates blocked) · track application status with a progress pipeline · withdraw an application · report suspicious listings · notifications |
| **Employer / Recruiter** | Register with company · manage company profile (logo, website, recruiter details) · create, edit, close/reopen and delete job/internship posts · view applicants with skill-match % · view full candidate profile and resume · update status (Applied → Shortlisted → Interview → Selected / Rejected) · private recruiter notes · notifications |
| **Admin** | Platform statistics dashboard · activate/deactivate/delete users · verify/reject companies · moderate (edit, close, delete) all job listings · review and resolve reported listings |
| **Everyone** | Landing page · job listing with keyword search, filters (type, location, skills, experience, work mode), sorting and pagination · job details · company pages · forgot/reset password · change password |

---

## 2. Folder structure

```
CareerOrbit/
├── backend/                 Express REST API (MVC)
│   ├── config/db.js         MongoDB connection
│   ├── models/              Mongoose schemas (User, CandidateProfile, Company, Job, Application, Notification, Report)
│   ├── controllers/         Business logic for each module
│   ├── routes/              Express routers (URL → controller)
│   ├── middleware/          protect / authorize (JWT + roles), error handler, multer upload
│   ├── utils/               generateToken, eligibility checker, notify helper
│   ├── seed/seed.js         Demo data for all three roles
│   ├── uploads/resumes/     Uploaded resume PDFs
│   ├── server.js            App entry point
│   └── .env.example
├── frontend/                React + Vite + Tailwind CSS
│   ├── src/api/axios.js     Axios instance (adds JWT automatically)
│   ├── src/context/         AuthContext, ToastContext
│   ├── src/components/      Navbar, DashboardLayout, JobCard, Modal, ProtectedRoute ...
│   ├── src/pages/           public / candidate / employer / admin / shared pages
│   └── .env.example
├── docs/                    API, database, testing, deployment, viva and report documents
└── README.md
```

---

## 3. Prerequisites

- **Node.js 18+** (tested on Node 22) and npm
- **MongoDB** – either local MongoDB Community Server (`mongodb://127.0.0.1:27017`) or a free **MongoDB Atlas** cluster

---

## 4. Installation & setup

### Step 1 – Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/careerorbit
JWT_SECRET=any_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Load demo data and start the API:

```bash
npm run seed       # creates demo users, companies, jobs, applications
npm run dev        # starts API with nodemon on http://localhost:5000
```

Check: open http://localhost:5000/api/health → `{"status":"ok", ...}`

### Step 2 – Frontend (new terminal)

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm run dev                 # http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 5. Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@careerorbit.com | Admin@123 |
| Recruiter (TechNova – verified) | hr@technova.com | Employer@123 |
| Recruiter (CloudPeak – verified) | talent@cloudpeak.com | Employer@123 |
| Recruiter (GreenLeaf – pending) | jobs@greenleaf.com | Employer@123 |
| Candidate | aarav@student.com | Student@123 |
| Candidate | priya@student.com | Student@123 |
| Candidate | rohan@student.com | Student@123 |
| Candidate | ananya@student.com | Student@123 |

The login page also has one-click **demo account buttons**.

---

## 6. Suggested demo flow (matches the handbook workflow)

1. Log in as **aarav@student.com** → complete profile → upload resume.
2. Go to **Find Jobs** → search/filter → open *AI Engineer (NLP)* → see the **eligibility checker** → **Apply** with a cover letter.
3. Try applying again → blocked as a duplicate.
4. Log out → log in as **hr@technova.com** → **My Job Posts** → **Applicants** → **Review** → change status to *Interview* and add notes.
5. Log back in as the candidate → **Notifications** shows the update and **My Applications** shows the new status.
6. Log in as **admin** → verify GreenLeaf Digital, review the reported listing, deactivate a user.

---

## 7. Scripts

| Location | Command | Purpose |
|----------|---------|---------|
| backend | `npm run dev` | Start API with auto-restart (nodemon) |
| backend | `npm start` | Start API (production) |
| backend | `npm run seed` | Reset database with demo data |
| frontend | `npm run dev` | Start React dev server |
| frontend | `npm run build` | Production build into `dist/` |
| frontend | `npm run preview` | Preview production build |

---

## 8. Documentation

| File | Contents |
|------|----------|
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Every REST endpoint with method, access and body |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Collections, fields, relationships, ER diagram |
| [docs/PROJECT_REPORT.md](docs/PROJECT_REPORT.md) | Features, architecture and development explanation |
| [docs/TESTING_CHECKLIST.md](docs/TESTING_CHECKLIST.md) | Manual + API testing checklist |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | MongoDB Atlas + Render + Vercel/Netlify deployment |
| [docs/VIVA_PREPARATION.md](docs/VIVA_PREPARATION.md) | Simple viva questions & answers |
| [docs/CareerOrbit.postman_collection.json](docs/CareerOrbit.postman_collection.json) | Import into Postman to test the APIs |

---

## 9. Libraries used (attribution)

express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv, multer, nodemon (backend) · react, react-dom, react-router-dom, axios, lucide-react (icons), tailwindcss, vite (frontend). Fonts: Plus Jakarta Sans and Sora from Google Fonts. All company and person names in the seed data are fictional.

---

## 10. Screenshots

| | |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Job search](docs/screenshots/job-search.png) |
| ![Eligibility](docs/screenshots/job-details-eligibility.png) | ![Candidate dashboard](docs/screenshots/candidate-dashboard.png) |
| ![Applicants](docs/screenshots/applicants.png) | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |

More in `docs/screenshots/`.
