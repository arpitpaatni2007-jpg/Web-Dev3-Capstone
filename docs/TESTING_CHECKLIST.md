# Testing Checklist – CareerOrbit

Run `npm run seed` in `backend` before testing so the demo data is fresh. Tick each item during the demo rehearsal.

## A. Authentication
- [ ] Register a new candidate → redirected to profile page
- [ ] Register a new employer with company name → redirected to company profile
- [ ] Register with an existing email → "account already exists" error
- [ ] Register with password < 6 chars / mismatched confirm → inline errors
- [ ] Login with wrong password → "Invalid email or password"
- [ ] Login with each demo account → correct dashboard opens
- [ ] Refresh the page while logged in → still logged in
- [ ] Logout → redirected to login, dashboard URLs now redirect to login
- [ ] Forgot password → open reset link → set new password → login works
- [ ] Settings → change password (wrong current password shows error)

## B. Role-based access
- [ ] Candidate opens `/employer/dashboard` → redirected to candidate dashboard
- [ ] Employer opens `/admin/users` → redirected to employer dashboard
- [ ] Postman: `GET /api/admin/stats` with candidate token → **403**
- [ ] Postman: `POST /api/jobs` without token → **401**
- [ ] Employer A cannot edit Employer B's job (`PUT /api/jobs/:id`) → **403**
- [ ] Admin deactivates a user → that user cannot log in (403)

## C. Candidate
- [ ] Edit profile (skills, education, experience, links) → save → refresh → data persists
- [ ] CGPA 15 → validation error
- [ ] Upload resume PDF → link opens the PDF
- [ ] Upload a .txt/.png → "Only PDF files are allowed"
- [ ] Job details shows eligibility score, checks and missing skills
- [ ] Apply with cover letter < 20 chars → error toast
- [ ] Apply successfully → "You have applied" shown
- [ ] Apply to the same job again (API) → "already applied"
- [ ] My Applications: tabs filter by status, progress pipeline shows stage
- [ ] Withdraw an "Applied" application (confirm modal) → removed
- [ ] Report a listing → success; reporting again → "already reported"

## D. Search & filters
- [ ] Keyword search "python"
- [ ] Filter type = Internship, work mode = Remote
- [ ] Filter location "pune", skills "React, Node.js", experience = Fresher
- [ ] Combination with no result → empty state + Clear filters
- [ ] Pagination (12 seeded jobs, 9 per page) → page 2 works
- [ ] Sort by "Deadline soon"
- [ ] Filters stay in the URL (copy URL to a new tab → same results)

## E. Employer
- [ ] Pending company shows a verification banner
- [ ] Update company profile → public company page reflects it
- [ ] Post a job with missing fields → inline errors
- [ ] Post a valid job → appears in My Job Posts and public listing
- [ ] Edit job → changes saved
- [ ] Close job (power icon) → disappears from public listing; reopen → back
- [ ] Delete job (confirm modal) → removed with its applications
- [ ] Applicants page shows skill match %, status tabs, resume link
- [ ] Change status → candidate receives notification
- [ ] Applicant detail: full profile, cover letter, notes saved

## F. Admin
- [ ] Overview shows counts and breakdown bars
- [ ] Users: search, role filter, deactivate/activate, delete (confirm)
- [ ] Companies: verify GreenLeaf → badge appears on its jobs; reject → employer can't post
- [ ] Jobs: edit, close/reopen, delete any listing
- [ ] Reports: dismiss, close job, delete job

## G. Notifications
- [ ] Bell shows red dot for unread
- [ ] Clicking a notification opens the linked page and marks it read
- [ ] Mark all as read, delete a notification

## H. Validation & error handling
- [ ] Open `/jobs/123` (invalid id) → "Job not found"
- [ ] Unknown frontend route → 404 page
- [ ] Unknown API route → JSON 404
- [ ] Stop MongoDB and start server → clear "Database connection failed" message

## I. Responsive UI
- [ ] Mobile (≈390px): navbar menu, filter drawer, dashboard sidebar drawer
- [ ] Tablet and desktop layouts
- [ ] Tables scroll horizontally on small screens

## J. Persistence
- [ ] Create/update any record → refresh browser → data still there (stored in MongoDB)

## Automated checks already run during development
- API test script: 67/67 checks passed
- Headless Chrome run: candidate apply flow, recruiter status update + job posting, admin verify, role-guard redirect, mobile screens
- `npm run build` for frontend: success
