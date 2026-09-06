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
<body style="margin:0;padding:24px 10px;background:#090909;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#151112;border:1px solid #522124;border-radius:14px;overflow:hidden;">
      <tr><td style="padding:26px 28px;background:#0d0a0a;border-bottom:3px solid #ef4444;"><p style="margin:0 0 8px;color:#f87171;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">SHUBHAM / CONTACT</p><h1 style="margin:0;color:#fff7f5;font-size:24px;font-weight:700;">Message received.</h1><p style="margin:7px 0 0;color:#d8b4b4;font-size:13px;">Thanks for reaching out to my portfolio.</p></td></tr>
      <tr><td style="padding:30px 28px;"><h2 style="margin:0 0 16px;color:#fff7f5;font-size:22px;font-weight:600;">Hi ${escapedName},</h2>
        <p style="margin:0 0 14px;color:#eadada;font-size:15px;line-height:1.7;">Your message has safely reached me. I appreciate you taking the time to connect.</p>
        <p style="margin:0 0 22px;color:#c9adae;font-size:15px;line-height:1.7;">I will review it and reply using the email address you provided.</p>
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0d0a0a;border:1px solid #63272b;border-left:4px solid #ef4444;border-radius:8px;"><tr><td style="padding:18px 20px;"><p style="margin:0 0 12px;color:#f87171;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Contact details</p><p style="margin:0 0 8px;color:#f7e8e8;font-size:14px;"><strong style="color:#fca5a5;">Name</strong><br>${escapedName}</p><p style="margin:0;color:#f7e8e8;font-size:14px;"><strong style="color:#fca5a5;">Email</strong><br>${escapedEmail}</p></td></tr></table>
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;"><tr><td style="padding-top:18px;border-top:1px solid #4a2528;"><p style="margin:0;color:#c9adae;font-size:14px;line-height:1.7;"><strong style="color:#fff7f5;">Next step</strong><br>I will get back to you as soon as possible.</p></td></tr></table>
        <p style="margin:24px 0 0;color:#eadada;font-size:15px;line-height:1.7;">Looking forward to connecting.</p><p style="margin:20px 0 0;color:#fff7f5;font-size:15px;line-height:1.5;">Best,<br><strong style="color:#f87171;">Shubham Kumar Sah</strong></p>
      </td></tr>
      <tr><td style="padding:18px 28px;background:#0d0a0a;border-top:1px solid #3c2022;"><p style="margin:0 0 5px;color:#a78b8b;font-size:12px;">Automated confirmation from shubham portfolio.</p><p style="margin:0;color:#765b5b;font-size:12px;">© 2026 Shubham Kumar Sah</p></td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  await sendMail(userEmail, subject, text, html);
}

export default { sendEmail };
