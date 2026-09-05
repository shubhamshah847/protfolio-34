import dotenv from 'dotenv'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});


// Function to send email
const sendMail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"SHUBHAM SHAH" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendEmail(userEmail,name) {
    const subject = "Welcome to shubham portfolio "
    const text = `Hi ${name} . this is from shubham shah . \n thanks for contacting us.  `
    const html = ` 
    html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank You for Contacting Us</title>
</head>

<body style="margin:0; padding:0; background-color:#f5f7fa; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
         style="background-color:#f5f7fa; padding:40px 15px;">

    <tr>
      <td align="center">

        <!-- Email Container -->
        <table width="600" cellpadding="0" cellspacing="0" border="0"
               style="width:100%; max-width:600px; background-color:#ffffff; border:1px solid #e5e7eb; border-radius:8px; overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="padding:28px 35px; border-bottom:1px solid #e5e7eb;">

              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>

                    <h1 style="margin:0; font-size:22px; font-weight:700; color:#111827;">
                      Your Company
                    </h1>

                  </td>

                  <td align="right">
                    <span style="font-size:13px; color:#6b7280;">
                      Contact Confirmation
                    </span>
                  </td>
                </tr>
              </table>

            </td>
          </tr>


          <!-- Main Content -->
          <tr>
            <td style="padding:40px 35px;">

              <h2 style="margin:0 0 20px; font-size:24px; font-weight:600; color:#111827;">
                Thank you for contacting us.
              </h2>

              <p style="margin:0 0 18px; font-size:15px; line-height:1.7; color:#4b5563;">
                Dear <strong style="color:#111827;">{{name}}</strong>,
              </p>

              <p style="margin:0 0 18px; font-size:15px; line-height:1.7; color:#4b5563;">
                Thank you for reaching out to us. We have successfully received
                your message and appreciate your interest in getting in touch.
              </p>

              <p style="margin:0 0 28px; font-size:15px; line-height:1.7; color:#4b5563;">
                Our team will review your enquiry and get back to you as soon
                as possible. You do not need to submit your request again.
              </p>


              <!-- Confirmation Box -->
             

              <!-- Response Information -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                     style="margin-top:28px;">

                <tr>
                  <td style="padding:15px 0; border-top:1px solid #e5e7eb;">

                    <p style="margin:0; font-size:14px; line-height:1.6; color:#6b7280;">
                      <strong style="color:#374151;">What happens next?</strong><br>
                      A member of our team will review your enquiry and contact
                      you using the information you provided.
                    </p>

                  </td>
                </tr>

              </table>


              <p style="margin:28px 0 0; font-size:15px; line-height:1.7; color:#4b5563;">
                Thank you for your time. We look forward to speaking with you.
              </p>

              <p style="margin:28px 0 0; font-size:15px; line-height:1.6; color:#111827;">
                Kind regards,<br>
                <strong>SHUBHAM SHAH</strong>
              </p>

            </td>
          </tr>


          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb; padding:24px 35px; border-top:1px solid #e5e7eb;">

              <p style="margin:0 0 8px; font-size:12px; line-height:1.5; color:#6b7280;">
                This email confirms that we have received your enquiry.
              </p>

              <p style="margin:0; font-size:12px; line-height:1.5; color:#9ca3af;">
                © 2026 SHUBHAM SHAH. All rights reserved.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>

  </table>

</body>
</html>


`;
await sendMail(userEmail, subject, text, html);
};

export default {
    sendEmail
}
