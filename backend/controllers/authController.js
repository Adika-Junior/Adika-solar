const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const PasswordResetToken = require("../models/PasswordResetToken");
const bcrypt = require("bcryptjs");
const {
  generateAccessToken,
  REFRESH_TOKEN_EXPIRY_DAYS,
} = require("../utils/jwtUtils");
const { generateRawToken, hashToken } = require("../utils/tokenUtils");
const { sendPasswordResetEmail } = require("../utils/email");

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000;

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  path: "/api/auth",
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
});

async function issueSession(res, user) {
  const accessToken = generateAccessToken(user);

  const rawRefreshToken = generateRawToken();
  await RefreshToken.create({
    user_id: user._id,
    token_hash: hashToken(rawRefreshToken),
    expires_at: new Date(
      Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    ),
  });

  res.cookie("refreshToken", rawRefreshToken, refreshCookieOptions);

  return { accessToken, refreshToken: rawRefreshToken };
}

// Login Controller
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    if (user.locked_until && user.locked_until > new Date()) {
      return res.status(423).json({
        success: false,
        message: "Account temporarily locked due to repeated failed attempts. Try again later.",
      });
    }

    if (!user.is_active) {
      return res
        .status(403)
        .json({ success: false, message: "This account has been deactivated." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      user.failed_login_attempts = (user.failed_login_attempts || 0) + 1;
      if (user.failed_login_attempts >= MAX_FAILED_ATTEMPTS) {
        user.locked_until = new Date(Date.now() + LOCK_DURATION_MS);
        user.failed_login_attempts = 0;
      }
      await user.save();
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    user.failed_login_attempts = 0;
    user.locked_until = undefined;
    user.last_login = new Date();
    await user.save();

    const { accessToken, refreshToken } = await issueSession(res, user);

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

// Signup Controller (public — always creates a "client" account)
exports.signup = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: "client",
    });

    await user.save();

    const { accessToken, refreshToken } = await issueSession(res, user);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      accessToken,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Signup error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Server error during registration" });
  }
};

// Issue a new access token from a valid, unexpired refresh token.
// Rotates the refresh token on every use (old one is deleted).
exports.refresh = async (req, res) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!rawRefreshToken) {
      return res
        .status(401)
        .json({ success: false, message: "No refresh token provided" });
    }

    const tokenHash = hashToken(rawRefreshToken);
    const stored = await RefreshToken.findOne({ token_hash: tokenHash });

    if (!stored || stored.expires_at < new Date()) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid or expired refresh token" });
    }

    const user = await User.findById(stored.user_id);
    if (!user || !user.is_active) {
      await RefreshToken.deleteOne({ _id: stored._id });
      return res
        .status(401)
        .json({ success: false, message: "Account no longer available" });
    }

    await RefreshToken.deleteOne({ _id: stored._id });
    const { accessToken, refreshToken } = await issueSession(res, user);

    res.status(200).json({ success: true, accessToken, refreshToken });
  } catch (error) {
    console.error("Refresh error:", error.message);
    res.status(500).json({ success: false, message: "Server error during token refresh" });
  }
};

exports.logout = async (req, res) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (rawRefreshToken) {
      await RefreshToken.deleteOne({ token_hash: hashToken(rawRefreshToken) });
    }
    res.clearCookie("refreshToken", { path: "/api/auth" });
    res.status(200).json({ success: true, message: "Logged out" });
  } catch (error) {
    console.error("Logout error:", error.message);
    res.status(500).json({ success: false, message: "Server error during logout" });
  }
};

// Always responds with the same message regardless of whether the email
// exists, to avoid leaking which addresses are registered.
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (user) {
      const rawToken = generateRawToken();
      await PasswordResetToken.create({
        user_id: user._id,
        token_hash: hashToken(rawToken),
        expires_at: new Date(Date.now() + RESET_TOKEN_EXPIRY_MS),
      });

      const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    res.status(200).json({
      success: true,
      message: "If that email is registered, a reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    res.status(500).json({ success: false, message: "Server error processing request" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    const tokenHash = hashToken(token);

    const resetToken = await PasswordResetToken.findOne({ token_hash: tokenHash });
    if (!resetToken || resetToken.used || resetToken.expires_at < new Date()) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired reset token" });
    }

    const user = await User.findById(resetToken.user_id);
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.failed_login_attempts = 0;
    user.locked_until = undefined;
    await user.save();

    resetToken.used = true;
    await resetToken.save();

    // Resetting the password revokes every existing session.
    await RefreshToken.deleteMany({ user_id: user._id });

    res.status(200).json({ success: true, message: "Password reset successful" });
  } catch (error) {
    console.error("Reset password error:", error.message);
    res.status(500).json({ success: false, message: "Server error resetting password" });
  }
};
