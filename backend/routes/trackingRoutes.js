const express = require("express");
const Tracking = require("../models/Tracking");
const { verifyToken } = require("../middleware/authMiddleware");
const { check, validationResult } = require("express-validator");

const router = express.Router();

// Log vehicle location
router.post(
  "/log",
  check("vehicle_id", "Vehicle ID is required").not().isEmpty(),
  check("latitude", "Latitude is required and should be a valid number").isDecimal(),
  check("longitude", "Longitude is required and should be a valid number").isDecimal(),
  check("user_id", "User ID is required").not().isEmpty(),
  verifyToken,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { vehicle_id, latitude, longitude, user_id } = req.body;

    try {
      const log = new Tracking({ user_id, vehicle_id, latitude, longitude });
      await log.save();

      // Emit to all connected clients
      const io = req.app.get("io");
      io.emit("vehicle-location", {
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        properties: {
          vehicleId: vehicle_id,
          timestamp: new Date(),
        },
      });

      res.json({ message: "Location logged successfully", log });
    } catch (error) {
      res.status(500).json({ message: "Error logging location", error: error.message });
    }
  }
);

// Get vehicle location history
router.get("/:vehicleId", verifyToken, async (req, res) => {
  try {
    const logs = await Tracking.find({ vehicle_id: req.params.vehicleId }).sort("-timestamp");
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching location logs", error: err.message });
  }
});

// Get recent location logs for a vehicle
router.get('/logs/:vehicleId', verifyToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const logs = await Tracking.find({ vehicle_id: req.params.vehicleId })
      .sort({ timestamp: -1 })
      .limit(limit);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching location logs', error: error.message });
  }
});

module.exports = router;