const mongoose = require("mongoose");

const SimTrackingSchema = new mongoose.Schema({
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
  sim_number: { type: String },
  imei: { type: String },
  provider: { type: String },
  
  // Location data
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  location_accuracy: { type: Number },
  speed: { type: Number },
  
  // Connection details
  signal_strength: { type: Number },
  connection_status: { type: Boolean, default: true },
  network_type: { type: String, enum: ['2G', '3G', '4G', '5G'] },
  
  // Additional metadata
  battery_level: { type: Number },
  is_moving: { type: Boolean, default: false },
  
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("SimTracking", SimTrackingSchema);