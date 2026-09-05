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

const sendMail = async (to, subject, text, html) => {
  await transporter.sendMail({
    from: `"SHUBHAM SHAH" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
};

async function sendEmail(userEmail, name) {
  const subject = "Welcome to shubham portfolio";
  const text = `Hi ${name}. This is from Shubham Shah.\nThanks for contacting us.`;
  const html = `
    <h2>Thank you for contacting us, ${name}.</h2>
    <p>We received your message and will get back to you soon.</p>
  `;

  await sendMail(userEmail, subject, text, html);
}

export default { sendEmail };
