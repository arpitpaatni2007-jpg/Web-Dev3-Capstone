# API Documentation – CareerOrbit

**Base URL (local):** `http://localhost:5000/api`

**Authentication:** Protected routes need the header

```
Authorization: Bearer <JWT token>
```

The token is returned by `/auth/register` and `/auth/login`.

**Response format:** Every response is JSON. Success responses contain `"success": true`. Errors return `{ "success": false, "message": "..." }` with a proper HTTP status code.

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error / duplicate / bad input |
| 401 | Not logged in or invalid token |
| 403 | Logged in but role not allowed / account deactivated |
| 404 | Resource or route not found |
| 500 | Server error |

---

## 1. Auth – `/api/auth`

| Method | Endpoint | Access | Body | Description |
|--------|----------|--------|------|-------------|
| POST | `/register` | Public | `name, email, password, role ("candidate" \| "employer"), companyName (employer only)` | Create account, returns token. Creates empty CandidateProfile or Company. |
| POST | `/login` | Public | `email, password` | Login, returns token + user |
| POST | `/logout` | Logged in | – | Logout (client deletes token) |
| GET | `/me` | Logged in | – | Current user details |
| PUT | `/change-password` | Logged in | `currentPassword, newPassword` | Change password |
| POST | `/forgot-password` | Public | `email` | Generates a reset token (shown on screen in demo; would be emailed in production) |
| POST | `/reset-password/:token` | Public | `password` | Reset password with token (valid 15 minutes) |

Example login response:

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "_id": "...", "name": "Aarav Sharma", "email": "aarav@student.com", "role": "candidate" }
}
```

---

## 2. Candidate Profile – `/api/profile`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/me` | Candidate | Get own profile |
| PUT | `/me` | Candidate | Update profile: `name, headline, phone, location, about, cgpa, graduationYear, experienceYears, skills[], education[], experience[], links{portfolio, github, linkedin}` |
| POST | `/me/resume` | Candidate | Upload resume – `multipart/form-data`, field name **resume**, PDF only, max 2 MB |
| GET | `/:userId` | Employer, Admin | View a candidate profile (employer only if the candidate applied to one of their jobs) |

---

## 3. Companies – `/api/companies`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Public | List verified companies |
| GET | `/me` | Employer | Get own company |
| PUT | `/me` | Employer | Create/update company: `name, description, website, logo, industry, location, size, recruiterName, recruiterDesignation` |
| GET | `/:id` | Public | Company details + its open jobs |

---

## 4. Jobs – `/api/jobs`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Public | Search open jobs (see query parameters below) |
| GET | `/mine` | Employer | Own jobs with applicant counts per status |
| POST | `/` | Employer | Create job |
| GET | `/:id` | Public | Job details + applicant count |
| PUT | `/:id` | Employer (owner), Admin | Update job |
| DELETE | `/:id` | Employer (owner), Admin | Delete job and its applications |
| GET | `/:id/eligibility` | Candidate | Eligibility result for logged-in candidate |
| POST | `/:id/report` | Candidate | Report listing: `reason` |

**Query parameters for `GET /api/jobs`:**

| Param | Example | Meaning |
|-------|---------|---------|
| `q` | `python` | Keyword in title, description or skills |
| `type` | `Internship` | Full-time, Part-time, Internship, Contract |
| `workMode` | `Remote` | On-site, Remote, Hybrid |
| `location` | `pune` | Partial, case-insensitive match |
| `skills` | `React,Node.js` | Jobs requiring any of these skills |
| `experience` | `0` | Jobs whose minimum experience ≤ value |
| `sort` | `deadline` | Default newest first |
| `page`, `limit` | `1`, `9` | Pagination |

**Create job body:**

```json
{
  "title": "MERN Stack Intern",
  "description": "At least 30 characters describing the role...",
  "type": "Internship",
  "workMode": "Hybrid",
  "location": "Hyderabad",
  "salary": "₹18,000 / month",
  "skills": ["React", "Node.js", "MongoDB"],
  "minExperience": 0,
  "minCgpa": 6,
  "eligibility": "B.Tech 2025/2026 batch",
  "openings": 5,
  "deadline": "2027-01-31"
}
```

**Eligibility response:**

```json
{
  "success": true,
  "alreadyApplied": false,
  "result": {
    "eligible": false,
    "score": 63,
    "skillScore": 50,
    "matchedSkills": ["SQL", "Python"],
    "missingSkills": ["Power BI", "Excel"],
    "checks": [
      { "label": "Skills match (at least 50%)", "passed": true, "detail": "2 of 4 required skills" },
      { "label": "Minimum CGPA 6.5", "passed": true, "detail": "Your CGPA: 8.4" },
      { "label": "Minimum experience 1 year(s)", "passed": false, "detail": "Your experience: 0 year(s)" },
      { "label": "Resume uploaded", "passed": true, "detail": "Resume found in profile" }
    ]
  }
}
```

---

## 5. Applications – `/api/applications` (all routes need login)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/job/:jobId` | Candidate | Apply. `multipart/form-data`: `coverLetter`, optional `resume` PDF (otherwise profile resume is used). Duplicate → 400 |
| GET | `/mine` | Candidate | Own applications with job and company |
| DELETE | `/:id` | Candidate | Withdraw (only while status is Applied) |
| GET | `/job/:jobId` | Employer (owner), Admin | Applicants of a job with profile summary. Optional `?status=` |
| GET | `/:id` | Candidate (own), Employer (owner), Admin | Application details |
| PUT | `/:id/status` | Employer (owner) | `status` (Applied, Shortlisted, Interview, Selected, Rejected), `recruiterNotes`. Creates a notification for the candidate when status changes |

---

## 6. Notifications – `/api/notifications` (login required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Latest 50 notifications + unread count |
| PUT | `/read-all` | Mark all as read |
| PUT | `/:id/read` | Mark one as read |
| DELETE | `/:id` | Delete a notification |

---

## 7. Admin – `/api/admin` (admin only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Counts, status/type breakdown, recent users |
| GET | `/users?role=&q=` | List users (except admin) |
| PUT | `/users/:id/toggle` | Activate / deactivate user |
| DELETE | `/users/:id` | Delete user and related data |
| GET | `/companies?status=` | List companies with job counts |
| PUT | `/companies/:id/verify` | `status`: pending, verified, rejected (owner is notified) |
| GET | `/jobs?status=` | All jobs with applicant counts |
| PUT | `/jobs/:id/status` | `status`: open, closed |
| GET | `/reports` | Reported listings |
| PUT | `/reports/:id/resolve` | Mark report resolved |

---

## 8. Other

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health check |
| GET | `/uploads/resumes/<file>.pdf` | Static resume files |
