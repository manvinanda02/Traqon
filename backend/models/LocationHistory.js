const mongoose = require("mongoose");

const LocationHistorySchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  task_id: { type: mongoose.Schema.Types.ObjectId, ref: "TaskAllocation", required: true },
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model("LocationHistory", LocationHistorySchema);
