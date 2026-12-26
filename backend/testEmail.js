require("dotenv").config();

const {
  sendPasswordResetEmail
} = require("./src/utils/emailService");

const testEmail = async () => {
  try {
    const result = await sendPasswordResetEmail(
      process.env.SMTP_USER,
      "test-reset-token-123456",
      "Logistics User"
    );

    console.log("Test email sent successfully!");
    console.log("Message ID:", result.messageId);
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
};

testEmail();