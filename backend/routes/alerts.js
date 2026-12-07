const express = require("express");
const {
  getActiveAlerts,
  resolveAlert,
} = require("../controllers/alertsController");
const authMiddleware = require("../middlewares/authMiddleware");
const router = express.Router();

router.use(authMiddleware);

router.get("/", getActiveAlerts);
router.put("/:alert_id/resolve", resolveAlert);

module.exports = router;
