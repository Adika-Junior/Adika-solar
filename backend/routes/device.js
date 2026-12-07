const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const { addDevice, getDevices } = require("../controllers/deviceController");

router.use(authMiddleware);

router.post("/add", addDevice);
router.get("/", getDevices);

module.exports = router;
