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

// Define the UnifiedTracking schema directly to avoid model loading issues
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
  transaction_id: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed }
});

// Create the model
const UnifiedTracking = mongoose.model('UnifiedTracking', UnifiedTrackingSchema);

// Generate and insert logs
async function insertLogs() {
  try {
    // Clear existing logs
    await UnifiedTracking.deleteMany({});
    console.log('Cleared existing logs');
    
    // Create mock IDs
    const mockUserId = new mongoose.Types.ObjectId();
    const mockVehicleId = new mongoose.Types.ObjectId();
    const mockTaskId = new mongoose.Types.ObjectId();
    
    console.log('Using IDs:');
    console.log(`User ID: ${mockUserId}`);
    console.log(`Vehicle ID: ${mockVehicleId}`);
    console.log(`Task ID: ${mockTaskId}`);
    
    const logs = [];
    const logTypes = ['gps', 'sim', 'fastag'];
    const count = 20; // 20 logs per type
    
    // Generate logs for each type
    for (const logType of logTypes) {
      for (let i = 0; i < count; i++) {
        // Generate random coordinates
        const latitude = 20 + Math.random() * 10;
        const longitude = 70 + Math.random() * 10;
        
        // Create log object with common fields
        const logData = {
          user_id: mockUserId,
          vehicle_id: mockVehicleId,
          task_id: mockTaskId,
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
    
    // Insert all logs at once
    await UnifiedTracking.insertMany(logs);
    console.log(`Successfully inserted ${logs.length} logs (${count} of each type)`);
    
  } catch (error) {
    console.error('Error inserting logs:', error);
  } finally {
    mongoose.disconnect();
    console.log('Database connection closed');
  }
}

// Run the function
insertLogs();