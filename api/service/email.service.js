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
<body style="margin:0;padding:16px 10px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
      <tr><td style="padding:20px 24px;background:#111827;"><h1 style="margin:0;color:#fff;font-size:21px;font-weight:600;">Shubham Kumar Sah</h1><p style="margin:4px 0 0;color:#d1d5db;font-size:13px;">Contact Confirmation</p></td></tr>
      <tr><td style="padding:24px;"><h2 style="margin:0 0 14px;color:#111827;font-size:23px;font-weight:600;">Thank you for contacting me.</h2>
        <p style="margin:0 0 12px;color:#374151;font-size:15px;line-height:1.6;">Dear <strong>${escapedName}</strong>,</p>
        <p style="margin:0 0 12px;color:#4b5563;font-size:15px;line-height:1.6;">Thank you for getting in touch with me. I have successfully received your contact request.</p>
        <p style="margin:0 0 18px;color:#4b5563;font-size:15px;line-height:1.6;">I appreciate your interest and will get back to you using the email address you provided.</p>
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;"><tr><td style="padding:16px 18px;"><p style="margin:0 0 10px;color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;">Contact Details</p><p style="margin:0 0 7px;color:#374151;font-size:14px;"><strong>Name:</strong> ${escapedName}</p><p style="margin:0;color:#374151;font-size:14px;"><strong>Email:</strong> ${escapedEmail}</p></td></tr></table>
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;"><tr><td style="padding-top:14px;border-top:1px solid #e5e7eb;"><p style="margin:0;color:#4b5563;font-size:14px;line-height:1.6;"><strong style="color:#111827;">What happens next?</strong><br>I will review your request and respond as soon as possible.</p></td></tr></table>
        <p style="margin:20px 0 0;color:#374151;font-size:15px;line-height:1.6;">Thank you for reaching out. I look forward to connecting with you.</p><p style="margin:18px 0 0;color:#111827;font-size:15px;line-height:1.5;">Kind regards,<br><strong>Shubham Kumar Sah</strong></p>
      </td></tr>
      <tr><td style="padding:16px 24px;background:#f9fafb;border-top:1px solid #e5e7eb;"><p style="margin:0 0 4px;color:#6b7280;font-size:12px;">This is an automated confirmation email.</p><p style="margin:0;color:#9ca3af;font-size:12px;">© 2026 Shubham Kumar Sah. All rights reserved.</p></td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  await sendMail(userEmail, subject, text, html);
}

export default { sendEmail };
