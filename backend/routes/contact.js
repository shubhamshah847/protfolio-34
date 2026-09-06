import { Router } from "express";

const router = Router();

// In-memory store just so you can see submissions land somewhere
// while you're developing. Swap this for a database or an email
// service (see README) whenever you're ready to go live.
const submissions = [];

export function getSubmissions() {
  return submissions;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
const MIN_MESSAGE_LENGTH = 120;

router.post("/", (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email and message are all required." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }
  if (String(message).trim().length < MIN_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Message must be at least ${MIN_MESSAGE_LENGTH} characters.` });
  }

  const submission = {
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    receivedAt: new Date().toISOString(),
  };

  submissions.push(submission);
  console.log("New contact form submission:", submission);

  // TODO: hook this up to a real email service (Resend, SendGrid, Nodemailer + SMTP)
  // to actually notify yourself. For now it's just logged + stored in memory.

  return res.status(200).json({ ok: true, message: "Message received." });
});

export default router;
