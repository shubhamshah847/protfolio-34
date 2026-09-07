# Shubham — Portfolio

A two-part project:

- **`frontend/`** — React + Vite site (the portfolio itself)
- **`backend/`** — Node + Express API that handles the contact form

## Frontend

```bash
cd frontend
npm install
cp .env.example .env      # points the frontend at your backend URL
npm run dev                # http://localhost:5173
```

Edit `src/data/site.js` to update your name, bio, projects, skills, and
socials — every section reads from that one file.

Build for production with `npm run build` (outputs to `frontend/dist`).

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev                 # http://localhost:3000
```

The backend exposes a single route:

- `POST /api/contact` — accepts `{ name, email, message }`, validates it,
  and stores it in MongoDB. Messages are managed from the protected `/admin`
  dashboard.

No email is sent when a visitor submits the form. Set `ADMIN_EMAIL` and
`ADMIN_SECRET_CODE` in `backend/.env` to protect the admin dashboard.

## Running both together

Open two terminals — one in `frontend/`, one in `backend/` — and run
`npm run dev` in each. The frontend is pre-configured to call
`http://localhost:3000` for the contact form.

## Deploying

- **Vercel (frontend + contact API)**: import the repository with the project
  root set to the repository root, then deploy. The root `vercel.json` builds
  `frontend/` and exposes `/api/contact` as a serverless function. Do not set
  `VITE_API_URL` to `localhost` in Vercel's environment variables.
- **Separate hosting**: the frontend can be deployed to any static host after
  `npm run build`; deploy `backend/` to Render, Railway, Fly.io, or another
  Node host and set `VITE_API_URL` to that public backend URL. Set the backend
  `FRONTEND_URL` env var to the deployed frontend URL so CORS allows it.
