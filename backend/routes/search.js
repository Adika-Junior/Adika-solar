const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const { search } = require("../controllers/searchController");

router.use(authMiddleware);
router.get("/", search);

module.exports = router;
