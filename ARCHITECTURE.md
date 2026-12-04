# CareerOrbit – System Architecture

## 1. Three-Tier Overview
- **Client Tier (Vercel):** React 19 + Vite SPA styled with Tailwind CSS. Uses `AuthContext` for session persistence and an Axios interceptor to attach `Authorization: Bearer <token>` headers.
- **Application Tier (Render):** Node.js + Express 5 REST API organized into modular routes, controllers, middleware (`protect`, `authorize`, Multer PDF upload), and utilities (`eligibility.js`, `notify.js`).
- **Data Tier (MongoDB Atlas):** Seven Mongoose collections (`User`, `CandidateProfile`, `Company`, `Job`, `Application`, `Notification`, `Report`) with schema-level validation and compound unique indexes.

## 2. Request Security Pipeline
`Request -> CORS Check -> protect (JWT + isActive check) -> authorize(...roles) -> Controller -> Mongoose -> JSON Response`
