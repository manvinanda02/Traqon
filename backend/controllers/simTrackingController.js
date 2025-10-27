const mongoose = require("mongoose");
const SimTracking = require("../models/SimTracking");
const LocationHistory = require("../models/LocationHistory");

exports.logSimLocation = async (req, res) => {
  const { 
    vehicle_id, 
    latitude, 
    longitude, 
    sim_number, 
    imei, 
    provider,
    location_accuracy,
    speed,
    signal_strength,
    network_type,
    battery_level,
    is_moving
  } = req.body;

  try {
    // Save in SimTracking collection
    const simLog = new SimTracking({ 
      vehicle_id, 
      latitude, 
      longitude, 
      sim_number, 
      imei, 
      provider,
      location_accuracy,
      speed,
      signal_strength,
      network_type,
      battery_level,
      is_moving,
      connection_status: true
    });
    await simLog.save();

    // Save in LocationHistory collection with required fields
    await LocationHistory.create({
      user_id: req.user ? req.user._id : new mongoose.Types.ObjectId(),
      vehicle_id,
      latitude,
      longitude,
    });

    res.json({ message: "SIM tracking logged successfully", simLog });
  } catch (error) {
    res.status(500).json({ message: "Error logging SIM tracking", error: error.message });
  }
};

exports.getSimLogs = async (req, res) => {
  try {
    const logs = await SimTracking.find({ vehicle_id: req.params.vehicleId })
      .populate('vehicle_id')  // This populates the vehicle details
      .sort("-timestamp");
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching SIM logs", error: error.message });
  }
};

exports.getLatestSimLocation = async (req, res) => {
  try {
    const latestLocation = await SimTracking.findOne({ vehicle_id: req.params.vehicleId })
      .populate('vehicle_id')
      .sort("-timestamp");
    
    if (!latestLocation) {
      return res.status(404).json({ message: "No location data found for this vehicle" });
    }
    
    res.json(latestLocation);
  } catch (error) {
    res.status(500).json({ message: "Error fetching latest location", error: error.message });
  }
};