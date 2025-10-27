const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { logSimLocation, getSimLogs, getLatestSimLocation } = require("../controllers/simTrackingController");

router.post("/log", verifyToken, logSimLocation);
router.get("/:vehicleId", verifyToken, getSimLogs);
router.get("/latest/:vehicleId", verifyToken, getLatestSimLocation);

module.exports = router;