import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

const sendMail = (to, subject, text, html) => transporter.sendMail({
  from: `"SHUBHAM SHAH" <${process.env.EMAIL_USER}>`,
  to,
  subject,
  text,
  html,
});

async function sendEmail(userEmail, name) {
  const subject = "Welcome to shubham portfolio";
  const text = `Hi ${name}. This is from Shubham Shah.\nThanks for contacting us.`;
  const escapedName = String(name).replace(/[&<>\"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  })[character]);
  const escapedEmail = String(userEmail).replace(/[&<>\"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  })[character]);
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Contact Confirmation</title></head>
<body style="margin:0;padding:24px 12px;background:#090909;font-family:Arial,Helvetica,sans-serif;color:#fff7f5;">
  <div style="max-width:580px;margin:0 auto;background:#151112;border:1px solid #522124;border-radius:14px;overflow:hidden;">
    <div style="padding:28px;background:#0d0a0a;border-bottom:3px solid #ef4444;">
      <div style="margin-bottom:9px;color:#f87171;font-size:12px;font-weight:700;letter-spacing:2px;">SHUBHAM / CONTACT</div>
      <h1 style="margin:0;font-size:25px;line-height:1.2;">Message received.</h1>
      <p style="margin:8px 0 0;color:#d8b4b4;font-size:13px;">Thanks for reaching out to my portfolio.</p>
    </div>
    <div style="padding:30px 28px;">
      <h2 style="margin:0 0 16px;font-size:22px;font-weight:600;">Hi ${escapedName},</h2>
      <p style="margin:0 0 14px;color:#eadada;font-size:15px;line-height:1.7;">Your message has safely reached me. I appreciate you taking the time to connect.</p>
      <p style="margin:0 0 22px;color:#c9adae;font-size:15px;line-height:1.7;">I will review it and reply using the email address you provided.</p>
      <div style="padding:18px 20px;background:#0d0a0a;border:1px solid #63272b;border-left:4px solid #ef4444;border-radius:8px;">
        <div style="margin-bottom:12px;color:#f87171;font-size:11px;font-weight:700;letter-spacing:1.5px;">CONTACT DETAILS</div>
        <div style="margin-bottom:10px;color:#fca5a5;font-size:12px;font-weight:700;">NAME<div style="margin-top:4px;color:#f7e8e8;font-size:14px;font-weight:400;">${escapedName}</div></div>
        <div style="color:#fca5a5;font-size:12px;font-weight:700;">EMAIL<div style="margin-top:4px;color:#f7e8e8;font-size:14px;font-weight:400;word-break:break-word;">${escapedEmail}</div></div>
      </div>
      <div style="margin-top:22px;padding-top:18px;border-top:1px solid #4a2528;color:#c9adae;font-size:14px;line-height:1.7;"><strong style="color:#fff7f5;">NEXT STEP</strong><br>I will get back to you as soon as possible.</div>
      <p style="margin:24px 0 0;color:#eadada;font-size:15px;line-height:1.7;">Looking forward to connecting.</p>
      <p style="margin:20px 0 0;font-size:15px;line-height:1.5;">Best,<br><strong style="color:#f87171;">Shubham Kumar Sah</strong></p>
    </div>
    <div style="padding:18px 28px;background:#0d0a0a;border-top:1px solid #3c2022;color:#a78b8b;font-size:12px;">Automated confirmation from shubham portfolio.<br><span style="color:#765b5b;">© 2026 Shubham Kumar Sah</span></div>
  </div>
</body>
</html>`;

  await sendMail(userEmail, subject, text, html);
}

export default { sendEmail };
