const mongoose = require('mongoose');

const FastagTrackingSchema = new mongoose.Schema({
  task_id: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskAllocation', required: true },
  fastag_transaction_id: { type: mongoose.Schema.Types.ObjectId, ref: 'FastagTransaction' }, // optional, for cross-reference

  toll_name: { type: String, required: true }, // Same as toll_location from FastagTransaction
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  direction: { type: String, enum: ['Entry', 'Exit'] },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FastagTracking', FastagTrackingSchema);