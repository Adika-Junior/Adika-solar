const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const {
  listIntegrations,
  linkIntegration,
  unlinkIntegration,
  syncIntegrationNow,
} = require("../controllers/integrationController");

router.use(authMiddleware);

router.get("/", listIntegrations);
router.post("/", linkIntegration);
router.delete("/:id", unlinkIntegration);
router.post("/:id/sync", syncIntegrationNow);

module.exports = router;
