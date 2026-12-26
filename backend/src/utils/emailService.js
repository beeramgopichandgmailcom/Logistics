
const nodemailer = require("nodemailer");

// Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Verify Gmail SMTP connection
const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("Gmail SMTP connection established successfully");
    return true;
  } catch (error) {
    console.error("Gmail SMTP connection failed:", error.message);
    return false;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetUrl =
    `${process.env.CLIENT_URL}/reset-password/${encodeURIComponent(resetToken)}`;

  const mailOptions = {
    from: {
      name: process.env.EMAIL_FROM_NAME || "LOGISTICS",
      address: process.env.EMAIL_FROM || process.env.SMTP_USER
    },
    to: email,
    subject: "Reset Your Logistics Account Password",

    text: `
Hello ${userName},

We received a request to reset your Logistics account password.

Use the following link to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request this password reset, you can safely ignore this email.

Regards,
LOGISTICS Team
    `,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #333;">
        <h2 style="color: #ff7834;">LOGISTICS</h2>

        <h3>Password Reset Request</h3>

        <p>Hello ${userName},</p>

        <p>
          We received a request to reset your Logistics account password.
        </p>

        <p>
          Click the button below to create a new password.
        </p>

        <a
          href="${resetUrl}"
          style="display: inline-block; padding: 13px 25px; background: #ff7834; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;"
        >
          Reset Password
        </a>

        <p style="margin-top: 25px;">
          This link expires in <strong>15 minutes</strong>.
        </p>

        <p>
          If you did not request this password reset, you can safely ignore this email.
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin-top: 30px;">

        <p style="font-size: 12px; color: #888;">
          LOGISTICS Team
        </p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  verifyEmailConnection,
  sendPasswordResetEmail
};
