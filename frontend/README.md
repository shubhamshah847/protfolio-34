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
  logs it, and stores it in memory. `GET /api/contact` lets you see what's
  come in while developing.

Right now submissions are just logged to the console + kept in memory —
nothing is emailed yet. To actually get notified when someone submits the
form, wire up an email service inside `backend/routes/contact.js`:

- **Resend** or **SendGrid** — simplest, a few lines with their SDK
- **Nodemailer + SMTP** — works with Gmail (app password), Mailtrap, etc.

The `.env.example` in `backend/` has commented-out SMTP variables ready
to fill in once you pick one.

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
