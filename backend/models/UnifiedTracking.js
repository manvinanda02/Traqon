const mongoose = require('mongoose');

const UnifiedTrackingSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  task_id: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskAllocation', required: true },
  fastag_transaction_id: { type: mongoose.Schema.Types.ObjectId, ref: 'FastagTransaction' },
  
  // Log type
  log_type: { type: String, enum: ['gps', 'sim', 'fastag'], required: true },
  
  // Common fields
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  
  // GPS specific fields
  speed: { type: Number },
  heading: { type: Number },
  
  // SIM specific fields
  sim_number: { type: String },
  signal_strength: { type: Number },
  network_type: { type: String, enum: ['2G', '3G', '4G', '5G'] },
  connection_status: { type: Boolean },
  
  // Fastag specific fields
  toll_name: { type: String },
  toll_amount: { type: Number },
  fastag_id: { type: String },
  transaction_id: { type: String },
  
  // Additional metadata
  metadata: { type: mongoose.Schema.Types.Mixed }
});

// Create indexes for faster queries
UnifiedTrackingSchema.index({ user_id: 1, timestamp: -1 });
UnifiedTrackingSchema.index({ vehicle_id: 1, timestamp: -1 });
UnifiedTrackingSchema.index({ task_id: 1, timestamp: -1 });
UnifiedTrackingSchema.index({ log_type: 1, timestamp: -1 });

module.exports = mongoose.model('UnifiedTracking', UnifiedTrackingSchema);