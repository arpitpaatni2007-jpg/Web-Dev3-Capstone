# Database Schema – CareerOrbit (MongoDB + Mongoose)

Database name: `careerorbit` · 7 collections · relationships are stored as `ObjectId` references and loaded with Mongoose `populate()`.

## ER diagram

```
             ┌──────────────┐ 1      1 ┌──────────────────┐
             │     User     │──────────│ CandidateProfile │   (role = candidate)
             │ name, email, │          └──────────────────┘
             │ password,    │ 1      1 ┌──────────────────┐
             │ role         │──────────│     Company      │   (role = employer)
             └──────┬───────┘          └────────┬─────────┘
                    │ 1                         │ 1
                    │ postedBy                  │ company
                    │ N                         │ N
                    │                 ┌─────────▼─────────┐
                    └────────────────►│        Job        │
                                      └─────────┬─────────┘
     User (candidate) 1 ── N  Application  N ── 1 Job      unique (job + candidate)
     User 1 ── N Notification
     Job  1 ── N Report  N ── 1 User (reportedBy)
```

---

## 1. users

| Field | Type | Rules |
|-------|------|-------|
| name | String | required, max 60 |
| email | String | required, unique, lowercase, email regex |
| password | String | required, min 6, **bcrypt hashed**, `select: false` |
| role | String | enum: admin, candidate, employer |
| isActive | Boolean | default true (admin can deactivate) |
| resetToken / resetTokenExpire | String / Date | for forgot password (token stored as SHA-256 hash) |
| createdAt / updatedAt | Date | timestamps |

A `pre("save")` hook hashes the password; `matchPassword()` compares with `bcrypt.compare`.

## 2. candidateprofiles

| Field | Type | Rules |
|-------|------|-------|
| user | ObjectId → User | required, unique (one profile per candidate) |
| headline, phone, location, about | String | about max 1000 |
| cgpa | Number | 0 – 10 |
| graduationYear | Number | |
| experienceYears | Number | min 0 |
| skills | [String] | used by search & eligibility |
| education | [ { institution*, degree*, field, startYear, endYear, grade } ] | embedded sub-documents |
| experience | [ { title*, company*, startDate, endDate, description } ] | embedded sub-documents |
| resumeUrl, resumeName | String | path of uploaded PDF |
| links | { portfolio, github, linkedin } | |

## 3. companies

| Field | Type | Rules |
|-------|------|-------|
| owner | ObjectId → User | required, unique (one company per employer) |
| name | String | required |
| description, website, logo, industry, location, size | String | |
| recruiterName, recruiterDesignation | String | |
| verificationStatus | String | enum: pending (default), verified, rejected |

## 4. jobs

| Field | Type | Rules |
|-------|------|-------|
| company | ObjectId → Company | required |
| postedBy | ObjectId → User | required (used for ownership checks) |
| title | String | required, max 100 |
| description | String | required |
| type | String | enum: Full-time, Part-time, Internship, Contract |
| workMode | String | enum: On-site, Remote, Hybrid |
| location | String | required |
| salary | String | salary or stipend text |
| skills | [String] | |
| minExperience | Number | min 0 |
| minCgpa | Number | 0 – 10 |
| eligibility | String | free-text note |
| openings | Number | min 1 |
| deadline | Date | required, future date on create |
| status | String | enum: open, closed |

## 5. applications

| Field | Type | Rules |
|-------|------|-------|
| job | ObjectId → Job | required |
| candidate | ObjectId → User | required |
| resumeSnapshot | { url, name } | copy of the resume at the time of applying |
| coverLetter | String | max 2000 |
| status | String | enum: Applied, Shortlisted, Interview, Selected, Rejected |
| recruiterNotes | String | private, only for recruiter |
| appliedAt | Date | default now |

**Compound unique index:** `{ job: 1, candidate: 1 }` → the database itself prevents duplicate applications (the controller also checks first and returns a friendly message).

## 6. notifications

| Field | Type | Rules |
|-------|------|-------|
| user | ObjectId → User | required |
| message | String | required |
| link | String | frontend route to open |
| readAt | Date | null = unread |

Created when: a candidate applies (employer notified), a recruiter changes status (candidate notified), admin verifies/rejects a company (employer notified).

## 7. reports

| Field | Type | Rules |
|-------|------|-------|
| job | ObjectId → Job | required |
| reportedBy | ObjectId → User | required |
| reason | String | required, max 500 |
| status | String | enum: open, resolved |

## Cascade deletes (done in controllers)

- Delete job → its applications and reports are deleted.
- Admin deletes employer → company, jobs, their applications and reports are deleted.
- Admin deletes candidate → profile and applications are deleted.
