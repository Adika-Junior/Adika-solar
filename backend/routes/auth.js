const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const {
  signupValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  handleValidationErrors,
} = require("../middlewares/validators");
const { authLimiter } = require("../middlewares/rateLimiters");

router.post(
  "/signup",
  authLimiter,
  signupValidation,
  handleValidationErrors,
  authController.signup
);

router.post(
  "/login",
  authLimiter,
  loginValidation,
  handleValidationErrors,
  authController.login
);

router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);

router.post(
  "/forgot-password",
  authLimiter,
  forgotPasswordValidation,
  handleValidationErrors,
  authController.forgotPassword
);

router.post(
  "/reset-password",
  authLimiter,
  resetPasswordValidation,
  handleValidationErrors,
  authController.resetPassword
);

module.exports = router;
