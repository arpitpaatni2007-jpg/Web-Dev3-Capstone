# Deployment Guide – CareerOrbit

Recommended (free tiers): **MongoDB Atlas** (database) → **Render** (backend) → **Vercel** or **Netlify** (frontend).

## 1. MongoDB Atlas
1. Create a free account at mongodb.com/atlas and create an **M0 free cluster**.
2. **Database Access** → add a database user with username/password.
3. **Network Access** → add IP `0.0.0.0/0` (allow from anywhere, needed for Render).
4. **Connect → Drivers** → copy the connection string, for example
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/careerorbit`

## 2. Backend on Render
1. Push the project to GitHub (the `.gitignore` files keep `.env` and `node_modules` out).
2. On render.com → **New → Web Service** → select the repo.
3. Settings:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
4. Environment variables:
   ```
   MONGO_URI=<your Atlas connection string>
   JWT_SECRET=<long random string>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=https://<your-frontend>.vercel.app
   NODE_ENV=production
   ```
5. Deploy and open `https://<backend>.onrender.com/api/health`.
6. Seed data once: Render → your service → **Shell** → `npm run seed` (or run `npm run seed` locally with `MONGO_URI` pointing to Atlas).

> Note: Render's free disk is temporary, so uploaded resumes are lost on redeploy/restart. This is fine for a demo; for production use Cloudinary or AWS S3.

## 3. Frontend on Vercel
1. vercel.com → **Add New Project** → import the repo.
2. Root directory: `frontend` · Framework preset: **Vite**
3. Environment variable: `VITE_API_URL=https://<backend>.onrender.com`
4. Deploy. `frontend/vercel.json` already rewrites all routes to `index.html` so React Router refreshes work.

### Alternative: Netlify
- Base directory `frontend`, build command `npm run build`, publish directory `frontend/dist`
- Add `VITE_API_URL` env variable
- `public/_redirects` is already included for client-side routing

## 4. After deployment
- Update `CLIENT_URL` on Render to the final frontend URL (CORS) and redeploy.
- Test login with demo accounts, apply flow and resume links.

## 5. Local demo (if no internet during viva)
```
mongod                          # or MongoDB service running
cd backend && npm run seed && npm run dev
cd frontend && npm run dev
```
Open http://localhost:5173
