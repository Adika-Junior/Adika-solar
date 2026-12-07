const rateLimit = require("express-rate-limit");

// Applied narrowly to auth endpoints only — a global limiter would false-positive
// on legitimate dashboard polling traffic once the frontend exists.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again in 15 minutes.",
  },
});

module.exports = { authLimiter };
