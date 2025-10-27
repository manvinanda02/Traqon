const mongoose = require('mongoose');

const TaskAllocationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  date: { type: Date, required: true },
  source: {
    location: { type: String, required: true },
    coordinates: { type: String }
  },
  destination: {
    location: { type: String, required: true },
    coordinates: { type: String }
  },
  status: { type: String, enum: ['assigned', 'in_transit', 'completed', 'cancelled'], default: 'assigned' },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TaskAllocation', TaskAllocationSchema);