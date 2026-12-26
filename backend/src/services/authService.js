
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client();
// Register a new user
const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    authProvider: "Local"
  });

  return user;
};

// Login an existing user
const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({
    email: normalizedEmail
  });

  if (!user || !user.password) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};

// Generate password reset token
const forgotPassword = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({
    email: normalizedEmail
  });

  // Do not reveal whether an account exists
  if (!user) {
    return null;
  }

  // Generate a cryptographically secure random token
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Store only the SHA-256 hash in MongoDB
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.resetPasswordToken = hashedToken;

  // Token expires after 15 minutes
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  return {
    user,
    resetToken
  };
};

// Reset user password
const resetPassword = async (token, newPassword) => {
  // Hash the token received from the reset link
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Find user with a valid, unexpired token
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() }
  });

  if (!user) {
    const error = new Error(
      "Password reset link is invalid or has expired"
    );

    error.statusCode = 400;
    throw error;
  }

  // Hash the new password
  user.password = await bcrypt.hash(newPassword, 12);

  // Invalidate the reset token
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;

  await user.save();

  return user;
};

// Authenticate user using Google
const authenticateWithGoogle = async (idToken) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("GOOGLE_CLIENT_ID is missing in environment variables");
  }

  let payload;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    payload = ticket.getPayload();
  } catch (error) {
    const authError = new Error("Invalid Google authentication token");
    authError.statusCode = 401;
    throw authError;
  }

  // Verify Google's email ownership
  if (!payload || payload.email_verified !== true || !payload.email) {
    const error = new Error("Google account email is not verified");
    error.statusCode = 401;
    throw error;
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase().trim();
  const name = payload.name?.trim() || email.split("@")[0];

  // Check whether this Google account already exists
  let user = await User.findOne({ googleId });

  if (user) {
    return user;
  }

  // Check whether an account with this email already exists
  user = await User.findOne({ email });

  if (user) {
    // Prevent linking a different Google account to an existing account
    if (user.googleId && user.googleId !== googleId) {
      const error = new Error(
        "This email is already linked to another Google account"
      );
      error.statusCode = 409;
      throw error;
    }

    // Link the verified Google account to the existing user
    user.googleId = googleId;
    await user.save();

    return user;
  }

  // Create a new Google user
  user = await User.create({
    name,
    email,
    googleId,
    password: null,
    authProvider: "Google"
  });

  return user;
};

// Generate JWT
const generateAuthToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }

  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Find authenticated user
const getUserById = async (userId) => {
  const user = await User.findById(userId).select(
    "-password -resetPasswordToken -resetPasswordExpires"
  );

  if (!user) {
    const error = new Error("User account not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser,
  authenticateWithGoogle,
  generateAuthToken,
  getUserById,
  forgotPassword,
  resetPassword
};
