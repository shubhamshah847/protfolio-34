import "dotenv/config";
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

// Function to send email
const sendMail = async (to, subject, text, html) => {
  await transporter.sendMail({
    from: `"SHUBHAM SHAH" <${process.env.EMAIL_USER}>`, // sender address
    to, // list of receivers
    subject, // Subject line
    text, // plain text body
    html, // html body
  });
};

async function sendEmail(userEmail,name) {
    const subject = "Welcome to shubham portfolio "
    const text = `Hi ${name} . this is from shubham shah . \n thanks for contacting us.  `
    const html =  ` 
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contact Confirmation</title>
</head>

<body style="
  margin:0;
  padding:0;
  background-color:#f4f6f8;
  font-family:Arial, Helvetica, sans-serif;
">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#f4f6f8; padding:40px 15px;">

    <tr>
      <td align="center">

        <!-- Main Email Container -->
        <table width="600" cellpadding="0" cellspacing="0" border="0"
          style="
            max-width:600px;
            width:100%;
            background-color:#ffffff;
            border:1px solid #e5e7eb;
            border-radius:8px;
            overflow:hidden;
          ">

          <!-- Header -->
          <tr>
            <td style="
              padding:28px 35px;
              background-color:#111827;
            ">

              <h1 style="
                margin:0;
                color:#ffffff;
                font-size:22px;
                font-weight:600;
              ">
                Shubham Kumar Sah
              </h1>

              <p style="
                margin:6px 0 0;
                color:#d1d5db;
                font-size:13px;
              ">
                Contact Confirmation
              </p>

            </td>
          </tr>


          <!-- Content -->
          <tr>
            <td style="padding:40px 35px;">

              <h2 style="
                margin:0 0 20px;
                color:#111827;
                font-size:24px;
                font-weight:600;
              ">
                Thank you for contacting me.
              </h2>


              <p style="
                margin:0 0 18px;
                color:#374151;
                font-size:15px;
                line-height:1.7;
              ">
                Dear <strong>{{name}}</strong>,
              </p>


              <p style="
                margin:0 0 18px;
                color:#4b5563;
                font-size:15px;
                line-height:1.7;
              ">
                Thank you for getting in touch with me.
                I have successfully received your contact request.
              </p>


              <p style="
                margin:0 0 28px;
                color:#4b5563;
                font-size:15px;
                line-height:1.7;
              ">
                I appreciate your interest and will review your request.
                I will get back to you using the email address you provided.
              </p>


              <!-- Contact Details -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="
                  background-color:#f9fafb;
                  border:1px solid #e5e7eb;
                  border-radius:6px;
                ">

                <tr>
                  <td style="padding:20px 22px;">

                    <p style="
                      margin:0 0 14px;
                      color:#6b7280;
                      font-size:12px;
                      font-weight:600;
                      text-transform:uppercase;
                    ">
                      Contact Details
                    </p>


                    <p style="
                      margin:0 0 10px;
                      color:#374151;
                      font-size:14px;
                    ">
                      <strong>Name:</strong>
                      {{name}}
                    </p>


                    <p style="
                      margin:0;
                      color:#374151;
                      font-size:14px;
                    ">
                      <strong>Email:</strong>
                      {{userEmail}}
                    </p>

                  </td>
                </tr>

              </table>


              <!-- Next Step -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="margin-top:28px;">

                <tr>
                  <td style="
                    padding-top:20px;
                    border-top:1px solid #e5e7eb;
                  ">

                    <p style="
                      margin:0;
                      color:#4b5563;
                      font-size:14px;
                      line-height:1.7;
                    ">
                      <strong style="color:#111827;">
                        What happens next?
                      </strong>
                      <br>
                      I will review your request and respond to you
                      as soon as possible.
                    </p>

                  </td>
                </tr>

              </table>


              <p style="
                margin:30px 0 0;
                color:#374151;
                font-size:15px;
                line-height:1.7;
              ">
                Thank you for reaching out. I look forward to connecting with you.
              </p>


              <p style="
                margin:28px 0 0;
                color:#111827;
                font-size:15px;
                line-height:1.6;
              ">
                Kind regards,<br>
                <strong>Shubham Kumar Sah</strong>
              </p>

            </td>
          </tr>


          <!-- Footer -->
          <tr>
            <td style="
              padding:22px 35px;
              background-color:#f9fafb;
              border-top:1px solid #e5e7eb;
            ">

              <p style="
                margin:0 0 6px;
                color:#6b7280;
                font-size:12px;
                line-height:1.5;
              ">
                This is an automated confirmation email.
              </p>

              <p style="
                margin:0;
                color:#9ca3af;
                font-size:12px;
              ">
                © 2026 Shubham Kumar Sah. All rights reserved.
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
