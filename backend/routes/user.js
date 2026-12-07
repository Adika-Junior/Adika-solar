const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const {
  getMe,
  updateMe,
  registerUser,
  updateUser,
  getUsers,
  getClients,
  updateUserStatus,
  deleteUser,
} = require("../controllers/userController");

router.use(authMiddleware);

// Self-service — any authenticated user manages their own profile here
router.get("/me", getMe);
router.put("/me", updateMe);

// Admin/manager: read access to the user directory
router.get("/", roleMiddleware(["admin", "manager"]), getUsers);
router.get("/clients", roleMiddleware(["admin", "manager"]), getClients);

// Admin-only: create technician/manager/client accounts on someone else's
// behalf, and manage existing accounts. Public self-signup is /api/auth/signup.
router.post("/register", roleMiddleware(["admin"]), registerUser);
router.put("/:id", roleMiddleware(["admin"]), updateUser);
router.patch("/:id/status", roleMiddleware(["admin"]), updateUserStatus);
router.delete("/:id", roleMiddleware(["admin"]), deleteUser);

module.exports = router;
