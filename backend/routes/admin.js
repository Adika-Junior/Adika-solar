const express = require("express");
const {
  createAdmin,
  getAdmins,
  updateAdmin,
} = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const router = express.Router();

// Protect all routes
router.use(authMiddleware);
router.use(roleMiddleware(["admin"]));

// Admin routes
router.post("/create", createAdmin);
router.get("/", getAdmins);
router.put("/:id", updateAdmin);

module.exports = router;
