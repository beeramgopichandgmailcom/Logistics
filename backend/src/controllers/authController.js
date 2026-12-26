
const authService = require("../services/authService");
const { sendPasswordResetEmail } = require("../utils/emailService");
// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
};

// Remove sensitive fields from user response
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  authProvider: user.authProvider,
  createdAt: user.createdAt
});

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    if (password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must not exceed 72 characters"
      });
    }

    const user = await authService.registerUser({
      name,
      email,
      password
    });

    const token = authService.generateAuthToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: formatUser(user)
      }
    });
  } catch (error) {
    console.error("Registration Error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to create account"
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const user = await authService.loginUser({
      email,
      password
    });

    const token = authService.generateAuthToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: formatUser(user)
      }
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to login"
    });
  }
};
// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    const result = await authService.forgotPassword(email);

    // Send email only when an account exists.
    if (result) {
      await sendPasswordResetEmail(
        result.user.email,
        result.resetToken,
        result.user.name
      );
    }

    // Generic response prevents account enumeration.
    return res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset link has been sent."
    });

  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again later."
    });
  }
};
// RESET PASSWORD
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (
      typeof token !== "string" ||
      !token.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    if (password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must not exceed 72 characters"
      });
    }

    await authService.resetPassword(token, password);

    return res.status(200).json({
      success: true,
      message: "Password has been reset successfully. Please log in."
    });

  } catch (error) {
    console.error("Reset Password Error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to reset password"
    });
  }
};
// Login / Register using Google
const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential || typeof credential !== "string") {
      return res.status(400).json({
        success: false,
        message: "Google credential is required"
      });
    }

    const user = await authService.authenticateWithGoogle(credential);

    const token = authService.generateAuthToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Google authentication successful",
      data: {
        user: formatUser(user)
      }
    });
  } catch (error) {
    console.error("Google authentication error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode
          ? error.message
          : "Unable to authenticate with Google"
    });
  }
};

// GET CURRENT USER
const getMe = async (req, res) => {
  try {
    const user = await authService.getUserById(req.userId);

    return res.status(200).json({
      success: true,
      data: {
        user: formatUser(user)
      }
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to retrieve user"
    });
  }
};

// LOGOUT
const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};

module.exports = {
  register,
  login,
  googleLogin,
  getMe,
  logout,
  forgotPassword,
  resetPassword
};
