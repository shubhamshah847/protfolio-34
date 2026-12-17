import jwt from "jsonwebtoken";
import {
  createGoogleOAuthClient,
  saveGoogleTokens,
} from "./googleClient.js";

export const authGoogle = (_req, res) => {
  const oauth2Client = createGoogleOAuthClient();
  const state = jwt.sign(
    { sub: _req.params._id, purpose: "google-oauth" },
    process.env.SERVICE_API_SECRET,
    { expiresIn: "10m" }
  );
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    state,
    scope: [
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/gmail.send",
    ],
  });
  res.redirect(url);
};

export const authGoogleCallback = async (req, res) => {
  try {
    const code = req.query.code;
    if (typeof code !== "string" || !code) {
      return res.status(400).send("Missing authorization code.");
    }

    const userId = req.user?._id ?? req.user?.id;
    if (!userId) {
      return res.status(401).send("Authenticated user is required.");
    }

    const oauth2Client = createGoogleOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    await saveGoogleTokens(userId, tokens);
    return res.redirect("http://localhost:5173/google/callback?status=connected");
  } catch (error) {
    console.error("Google OAuth callback failed:", error);
    return res.status(500).send("Auth failed");
  }
};
