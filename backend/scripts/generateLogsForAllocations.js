/**
 * Generate logs for vehicles in the unified tracking dashboard
 * This script fetches actual allocations and creates logs for them
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Define schemas directly to avoid model loading issues
const TaskAllocationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  date: { type: Date },
  source: {
    location: { type: String },
    coordinates: { type: String }
  },
  destination: {
    location: { type: String },
    coordinates: { type: String }
  },
  status: { type: String, enum: ['assigned', 'in_transit', 'completed', 'cancelled'] },
  created_at: { type: Date, default: Date.now }
});

const UnifiedTrackingSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  task_id: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskAllocation', required: true },
  log_type: { type: String, enum: ['gps', 'sim', 'fastag'], required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  speed: { type: Number },
  heading: { type: Number },
  sim_number: { type: String },
  signal_strength: { type: Number },
  network_type: { type: String, enum: ['2G', '3G', '4G', '5G'] },
  connection_status: { type: Boolean },
  toll_name: { type: String },
  toll_amount: { type: Number },
  fastag_id: { type: String },
  transaction_id: { type: String }
});

// Create models
const TaskAllocation = mongoose.model('TaskAllocation', TaskAllocationSchema);
const UnifiedTracking = mongoose.model('UnifiedTracking', UnifiedTrackingSchema);

// Generate logs for actual allocations
async function generateLogsForAllocations() {
  try {
    // Get all allocations
    const allocations = await TaskAllocation.find().exec();
    
    if (allocations.length === 0) {
      console.log('No allocations found. Please create allocations first.');
      return;
    }
    
    console.log(`Found ${allocations.length} allocations. Generating logs...`);
    
    // Delete existing logs
    await UnifiedTracking.deleteMany({});
    console.log('Cleared existing logs');
    
    const logs = [];
    const logTypes = ['gps', 'sim', 'fastag'];
    
    // Generate 10 logs per allocation (all types)
    for (const allocation of allocations) {
      for (let i = 0; i < 10; i++) {
        // Generate logs for each type
        for (const logType of logTypes) {
          // Parse coordinates or generate random ones
          let latitude, longitude;
          
          if (allocation.source && allocation.source.coordinates) {
            const coords = allocation.source.coordinates.split(',');
            if (coords.length === 2) {
              latitude = parseFloat(coords[0]) + (Math.random() - 0.5) * 0.1;
              longitude = parseFloat(coords[1]) + (Math.random() - 0.5) * 0.1;
            } else {
              latitude = 20 + Math.random() * 10;
              longitude = 70 + Math.random() * 10;
            }
          } else {
            latitude = 20 + Math.random() * 10;
            longitude = 70 + Math.random() * 10;
          }
          
          // Create log object with common fields
          const logData = {
            user_id: allocation.user_id,
            vehicle_id: allocation.vehicle_id,
            task_id: allocation._id,
            log_type: logType,
            latitude,
            longitude,
            timestamp: new Date(Date.now() - Math.floor(Math.random() * 86400000)) // Random time in the last 24 hours
          };
          
          // Add type-specific fields
          switch (logType) {
            case 'gps':
              logData.speed = Math.floor(Math.random() * 100);
              logData.heading = Math.floor(Math.random() * 360);
              break;
            case 'sim':
              logData.sim_number = `98${Math.floor(Math.random() * 100000000)}`;
              logData.signal_strength = Math.floor(Math.random() * 5);
              logData.network_type = ['2G', '3G', '4G', '5G'][Math.floor(Math.random() * 4)];
              logData.connection_status = Math.random() > 0.1;
              break;
            case 'fastag':
              logData.toll_name = `Toll Plaza ${Math.floor(Math.random() * 10) + 1}`;
              logData.toll_amount = Math.floor(Math.random() * 500) + 50;
              logData.fastag_id = `FT${Math.floor(Math.random() * 1000000)}`;
              logData.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
              break;
          }
          
          logs.push(logData);
        }
      }
    }
    
    // Insert all logs
    if (logs.length > 0) {
      await UnifiedTracking.insertMany(logs);
      console.log(`Successfully inserted ${logs.length} logs for ${allocations.length} allocations`);
    } else {
      console.log('No logs were generated');
    }
    
  } catch (error) {
    console.error('Error generating logs:', error);
  } finally {
    mongoose.disconnect();
    console.log('Database connection closed');
  }
}

// Run the function
generateLogsForAllocations();