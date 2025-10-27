const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  vehicle_number: { type: String, required: true, unique: true },
  model: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Truck', 'Van', 'Bike', 'Bus', 'Car', 'Riksha', 'Auto', 'Tempo', 'Other'],
    required: true 
  },
  fastag_id: { type: String, unique: true, sparse: true },
  v_status: { 
    type: String, 
    enum: ['Active', 'InActive', 'Available', 'Maintenance'],
    default: 'Available'
  },
  created_at: { type: Date, default: Date.now }
});

// Add static method to update vehicle status based on user status
VehicleSchema.statics.updateStatusBasedOnUser = async function(userId, userStatus) {
  try {
    const vehicle = await this.findOne({ owner_id: userId });
    if (!vehicle) return;

    // Update vehicle status based on user status
    switch (userStatus) {
      case 'Online':
        vehicle.v_status = 'Active';
        break;
      case 'Offline':
        vehicle.v_status = 'InActive';
        break;
      case 'Not Using':
      case 'Suspended':
        vehicle.v_status = 'Available';
        break;
      default:
        vehicle.v_status = 'InActive';
    }

    await vehicle.save();
  } catch (error) {
    console.error('Error updating vehicle status:', error);
    throw error;
  }
};

module.exports = mongoose.model('Vehicle', VehicleSchema);
