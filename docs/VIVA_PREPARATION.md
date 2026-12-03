# Viva Preparation – CareerOrbit (Simple Q&A)

## 1. Project in 30 seconds
"CareerOrbit is a MERN-stack Job & Internship Portal with three roles. **Candidates** build a profile, upload a resume, search and filter jobs, check eligibility and apply. **Recruiters** create a company profile, post jobs and move applicants through statuses – Applied, Shortlisted, Interview, Selected or Rejected – and the candidate gets a notification. The **Admin** verifies companies, manages users and handles reported listings. Security uses bcrypt for passwords and JWT with role-based middleware on the backend."

## 2. MERN basics
**Q: What is MERN?** MongoDB (database), Express.js (backend framework), React.js (frontend library), Node.js (JavaScript runtime on the server).

**Q: Why MongoDB?** Stores JSON-like documents, flexible schema, works naturally with JavaScript objects. Mongoose adds schemas, validation and relationships.

**Q: What is Node.js / NPM?** Node runs JavaScript outside the browser. NPM is the package manager; dependencies are listed in `package.json` and installed with `npm install`.

**Q: What are modules?** Each file exports something with `module.exports` and other files use `require()`. Example: `controllers/jobController.js` exports functions used by `routes/jobRoutes.js`.

## 3. Backend
**Q: Explain your folder structure.** `models` (schemas), `controllers` (logic), `routes` (URLs), `middleware` (auth, errors, upload), `config` (DB connection), `utils` (token, eligibility, notify), `seed` (demo data), `server.js` (entry).

**Q: What is MVC?** Model = data (Mongoose schemas), View = React UI, Controller = logic that handles requests. Routes connect URLs to controllers.

**Q: What is middleware?** A function that runs between request and response with `(req, res, next)`. Examples: `express.json()` parses the body, `protect` checks the JWT, `authorize` checks role, `upload.single("resume")` handles files, `errorHandler` formats errors.

**Q: What is REST?** An API style using HTTP methods on resources: GET (read), POST (create), PUT (update), DELETE (delete). E.g. `GET /api/jobs`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id`.

**Q: How do you handle errors?** Controllers set a status code and `throw new Error(message)`. Express 5 automatically passes errors from async functions to `errorMiddleware.js`, which also converts Mongoose ValidationError (400), CastError (404), duplicate key 11000 (400) and Multer errors into clean JSON.

**Q: What are environment variables?** Secret/config values in `.env` (MONGO_URI, JWT_SECRET, PORT, CLIENT_URL) loaded by `dotenv` into `process.env`. `.env` is not committed; `.env.example` shows the required keys.

**Q: What is CORS?** Browser security that blocks requests to another origin. The `cors` middleware allows our frontend URL to call the API.

## 4. Database
**Q: Which collections?** users, candidateprofiles, companies, jobs, applications, notifications, reports.

**Q: How are relationships made?** By storing `ObjectId` references, e.g. `Job.company → Company`, `Application.job → Job`, `Application.candidate → User`. `populate()` replaces the id with the actual document.

**Q: What validation is used?** `required`, `enum`, `min/max`, `maxlength`, `unique`, email `match` regex in schemas, plus frontend checks.

**Q: How do you prevent duplicate applications?** Controller checks if an application already exists, and a **unique compound index** `{ job: 1, candidate: 1 }` makes MongoDB reject duplicates.

**Q: What is aggregation used for?** Counting applications per job per status (`$match`, `$group`) for recruiter and admin dashboards.

## 5. Authentication & authorization
**Q: How is the password stored?** Hashed with **bcrypt** (salt + hash) in a `pre("save")` hook. We never store plain text. Login uses `bcrypt.compare`.

**Q: What is a salt?** Random data added before hashing so the same password gives different hashes, which protects against rainbow-table attacks.

**Q: What is JWT?** JSON Web Token = header.payload.signature. After login the server signs `{ id }` with `JWT_SECRET`. The client sends it in `Authorization: Bearer <token>`. The server verifies the signature with `jwt.verify`.

**Q: Authentication vs Authorization?** Authentication = who you are (login, `protect`). Authorization = what you are allowed to do (`authorize("admin")`, ownership checks).

**Q: Is hiding buttons enough?** No. Every protected API checks the token and role on the backend, so even Postman requests get 401/403.

**Q: How does logout work?** JWT is stateless, so the frontend deletes the token from localStorage and clears the user from context.

**Q: Forgot password?** Server creates a random token, stores its SHA-256 hash with 15-minute expiry, user opens `/reset-password/:token` and sets a new password. In production the link would be emailed.

## 6. Frontend
**Q: Why React + Vite?** Component-based UI, fast development server and build.

**Q: How is routing done?** `react-router-dom`. `App.jsx` defines routes. `ProtectedRoute` checks login and allowed roles, otherwise redirects.

**Q: How is the logged-in user shared?** `AuthContext` (Context API) stores `user`, `login`, `register`, `logout` for all components.

**Q: How are API calls made?** One axios instance in `src/api/axios.js` with a request interceptor that attaches the token automatically.

**Q: Hooks used?** `useState` (form data, lists), `useEffect` (fetch data on load), `useContext` (auth/toast), `useParams`, `useNavigate`, `useSearchParams` (filters in URL).

**Q: Styling?** Tailwind CSS utility classes with custom theme colours and reusable classes (`btn-primary`, `card`, `input`) in `index.css`.

## 7. Important features to demo / explain
| Feature | Where in code |
|---------|---------------|
| Search & filter | `jobController.getJobs` builds a MongoDB filter from query params (regex, `$in`, `$lte`) + pagination with `skip/limit` |
| Eligibility checker | `utils/eligibility.js` |
| Apply with resume | `applicationController.applyToJob` + `middleware/uploadMiddleware.js` (Multer, PDF only, 2 MB) |
| Status update + notification | `applicationController.updateApplicationStatus` + `utils/notify.js` |
| Role protection | `middleware/authMiddleware.js` |
| Admin company verification | `adminController.verifyCompany` |

## 8. Important API routes to remember
```
POST   /api/auth/register            POST /api/auth/login        GET /api/auth/me
GET    /api/jobs?q=&type=&location=&skills=&experience=&workMode=
POST   /api/jobs                      PUT/DELETE /api/jobs/:id
GET    /api/jobs/:id/eligibility
POST   /api/applications/job/:jobId   GET /api/applications/mine
GET    /api/applications/job/:jobId   PUT /api/applications/:id/status
GET    /api/notifications             PUT /api/notifications/read-all
GET    /api/admin/stats               PUT /api/admin/companies/:id/verify
```

## 9. Tricky questions
**Q: What happens if a job is deleted?** Its applications and reports are deleted too (cascade in controller).

**Q: Why store a resume snapshot in each application?** So the recruiter sees exactly the resume sent, even if the candidate later uploads a new one.

**Q: Why not WebSockets for notifications?** Kept within syllabus scope; notifications are stored in MongoDB and fetched when the user navigates.

**Q: What would you improve?** Email notifications, cloud storage for resumes, refresh tokens, interview scheduling, unit tests with Jest.

**Q: How do you run the project?** `npm install` in both folders, set `.env`, `npm run seed`, `npm run dev` in backend and frontend.
