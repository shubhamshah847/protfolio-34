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
npm run dev                 # http://localhost:5000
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
`http://localhost:5000` for the contact form.

## Deploying

- **Frontend**: any static host — Vercel, Netlify, GitHub Pages (after `npm run build`)
- **Backend**: Render, Railway, Fly.io, or any Node host — just set the
  `FRONTEND_URL` env var to your deployed frontend's URL so CORS allows it
