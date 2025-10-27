const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { 
  logFastagEvent, 
  getFastagLogs, 
  getLatestFastagEvent,
  getFastagTransactions
} = require("../controllers/fastagTrackingController");
const FastagTransaction = require("../models/FastagTransaction");

// Log a new Fastag event
router.post("/log", verifyToken, logFastagEvent);

// Get all Fastag logs for a task
router.get("/task/:taskId", verifyToken, getFastagLogs);

// Get latest Fastag event for a task
router.get("/latest/:taskId", verifyToken, getLatestFastagEvent);

// Get all Fastag transactions for a task
router.get("/transactions/:taskId", verifyToken, getFastagTransactions);
const { getMyFastagLogs } = require("../controllers/fastagTrackingController");

// User's own Fastag logs
router.get("/my", verifyToken, getMyFastagLogs);
module.exports = router;