# Project Report – CareerOrbit: Job & Internship Portal

## 1. Introduction

**Problem:** Students and fresh graduates struggle to find genuine openings, often do not know if they are eligible, and rarely get updates after applying. Small companies need a simple way to publish jobs and manage applicants.

**Solution:** CareerOrbit is a MERN-stack web application where candidates build a profile and apply, recruiters publish openings and move applicants through a hiring pipeline, and an admin keeps the platform trustworthy.

**Objective (from handbook, Project 4):** Build a recruitment platform connecting candidates with employers. Candidates create profiles and apply; employers publish openings and manage applicants.

## 2. User roles

| Role | Description |
|------|-------------|
| Candidate / Student | Looks for jobs and internships |
| Employer / Recruiter | Posts openings for their company and hires |
| Admin | Moderates users, companies, listings and reports |

Admin accounts cannot be created through public registration (only via the seed script), which prevents privilege escalation.

## 3. Handbook requirement mapping

| Handbook module | Implementation in CareerOrbit |
|-----------------|------------------------------|
| Authentication & role onboarding | Register with role selection (candidate/employer), JWT login, logout, forgot/reset password, separate dashboards, `ProtectedRoute` on frontend and `protect` + `authorize` middleware on backend |
| Candidate profile & resume | Personal details, education list, skills tags, experience list, CGPA, portfolio/GitHub/LinkedIn links, PDF resume upload with Multer |
| Employer/company profile | Company name, description, website, logo URL, industry, size, recruiter name/designation, **admin verification** (pending/verified/rejected) |
| Job & internship listings | Create/edit/close/reopen/delete with role, type, work mode, location, stipend/salary, skills, eligibility, min CGPA, min experience, openings, deadline |
| Search & filters | Keyword search; filters for job type, location, skills, experience and remote/on-site/hybrid; sorting; pagination |
| Application workflow | Apply with resume + cover letter, **duplicate prevention** (controller check + unique DB index), status tracking with progress pipeline, withdraw |
| Recruiter applicant management | Applicant list with skill-match %, status tabs, quick status change, applicant detail page with full profile & resume, private notes |
| Notifications & admin | Notifications on new application, status change and company verification; admin manages users, companies and reported listings |
| Extra: Eligibility checker | Compares job requirements with candidate profile (skills ≥ 50%, CGPA, experience, resume) and shows score, missing skills |

Pages from the handbook – Home, job listing, job details, candidate register/login/dashboard, candidate profile/resume, employer register/login/dashboard, company profile, post/edit job, applicant list/detail, my applications, admin dashboard, notifications/settings – are all implemented.

## 4. System architecture

```
 React (Vite)  ──axios + JWT──►  Express REST API  ──Mongoose──►  MongoDB
  pages, components              routes → middleware → controllers → models
  AuthContext (token)            protect / authorize / multer / errorHandler
```

The backend follows **MVC**:
- **Model** – Mongoose schemas in `models/` (data structure + validation)
- **View** – the React frontend (JSON is returned by the API)
- **Controller** – functions in `controllers/` containing business logic
- **Routes** – map URL + HTTP method to a controller, with middleware

### Request life cycle (example: recruiter updates application status)

1. React calls `api.put("/applications/ID/status", { status: "Interview" })`. The axios interceptor adds `Authorization: Bearer <token>`.
2. `routes/applicationRoutes.js` → `protect` verifies the JWT and loads `req.user`.
3. `authorize("employer")` checks the role.
4. `updateApplicationStatus` controller checks the job belongs to this recruiter, validates the status, saves it and creates a Notification for the candidate.
5. JSON response → React shows a toast and updates the UI.
6. Any thrown error goes to `errorMiddleware.js`, which returns a clean JSON message with the right status code.

## 5. Module explanation

### 5.1 Authentication
- Passwords hashed with **bcrypt** (salt rounds 10) in a Mongoose `pre("save")` hook.
- On login a **JWT** is signed with `JWT_SECRET` containing the user id, valid for 7 days.
- Frontend stores the token in `localStorage`, `AuthContext` loads the user via `/auth/me` on refresh.
- Deactivated users cannot log in or use existing tokens.
- Forgot password generates a random token; only its SHA-256 hash is stored, valid 15 minutes. (In this demo the link is displayed instead of emailed, because no email service is configured.)

### 5.2 Eligibility checker (`utils/eligibility.js`)
Simple rule-based logic, easy to explain:
1. Skill match % = matched job skills ÷ total job skills × 100 (case-insensitive).
2. Checks: skill match ≥ 50%, CGPA ≥ job min CGPA, experience ≥ job min experience, resume uploaded.
3. Final score = average of skill % and % of checks passed.
4. Eligible only if all checks pass; missing skills are listed as "skills to learn".

### 5.3 Duplicate application prevention
Two layers: the controller checks `Application.findOne({ job, candidate })` before creating, and the schema has a **unique compound index** so the database rejects duplicates even if two requests arrive together.

### 5.4 File uploads
Multer stores PDFs in `backend/uploads/resumes/` with a unique name (`userId-timestamp.pdf`), allows only `application/pdf` and max 2 MB. Express serves them statically from `/uploads`. Each application stores a **resume snapshot**, so later profile changes do not alter what the recruiter received.

### 5.5 Notifications
Stored in MongoDB (no WebSockets, as per syllabus scope). The dashboard header fetches the unread count whenever the page changes.

## 6. Security measures
- bcrypt password hashing; password field hidden with `select: false`
- JWT on all private routes; role checks **on the backend**, not just hidden buttons
- Ownership checks (recruiter can only edit/see own jobs & applicants; candidate only own applications)
- Input validation on frontend forms and Mongoose schemas; regex inputs escaped
- Secrets in `.env` (not committed); `.env.example` provided
- CORS restricted to `CLIENT_URL`

## 7. UI / UX
- Career-tech theme: deep navy + violet brand + cyan "orbit" accent, Sora & Plus Jakarta Sans fonts
- Fully responsive (mobile menu, collapsible dashboard sidebar, mobile filter drawer)
- Loading spinners, empty states, toast notifications, confirmation modals before deletes
- Inline form errors and character counters

## 8. Testing performed
- Automated API test script: **67 checks passed** (auth, validation, role guards, filters, uploads, duplicates, status updates, notifications, admin actions, password reset, 404 handling).
- Headless Chrome end-to-end run of the main journey for all three roles, plus mobile viewport screenshots.
- Production build of the frontend (`npm run build`) succeeds.

## 9. Future scope
Email notifications (Nodemailer), cloud file storage (Cloudinary/S3), interview scheduling calendar, saved jobs, analytics charts, refresh tokens.

## 10. Conclusion
CareerOrbit delivers the complete Project 4 workflow – candidate profile → company profile → job publishing → search & filter → apply → recruiter review → status update → candidate notification – using only the concepts from the backend syllabus: Node.js modules, Express routing and middleware, MVC, REST CRUD, MongoDB/Mongoose with relationships and validation, environment variables, bcrypt and JWT role-based authorization.
