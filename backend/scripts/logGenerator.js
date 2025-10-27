/**
 * Automated Log Generator for Unified Tracking System
 * 
 * This script generates random logs for GPS, SIM, and Fastag tracking
 * based on active task allocations in the system.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import models
const UnifiedTracking = require('../models/UnifiedTracking');
const TaskAllocation = require('../models/TaskAllocation');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected for log generation'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

/**
 * Generate a random log entry for a given allocation
 * @param {Object} allocation - Task allocation object with populated user_id and vehicle_id
 * @param {String} logType - Type of log to generate ('gps', 'sim', or 'fastag')
 * @returns {Object} Log data object
 */
const generateRandomLog = (allocation, logType) => {
  if (!allocation.user_id || !allocation.vehicle_id) {
    console.error('Invalid allocation, missing user or vehicle');
    return null;
  }
  
  // Generate random coordinates near the source/destination
  const baseLocation = Math.random() > 0.5 ? allocation.source : allocation.destination;
  const baseLat = baseLocation?.coordinates?.split(',')[0] || (Math.random() * 10 + 20); // Default to random if no coordinates
  const baseLng = baseLocation?.coordinates?.split(',')[1] || (Math.random() * 10 + 70);
  
  // Add small random offset to coordinates
  const latitude = parseFloat(baseLat) + (Math.random() - 0.5) * 0.1;
  const longitude = parseFloat(baseLng) + (Math.random() - 0.5) * 0.1;
  
  // Create log object with common fields
  const logData = {
    user_id: allocation.user_id._id,
    vehicle_id: allocation.vehicle_id._id,
    task_id: allocation._id,
    log_type: logType,
    latitude,
    longitude,
    timestamp: new Date()
  };
  
  // Add type-specific fields
  switch (logType) {
    case 'gps':
      logData.speed = Math.floor(Math.random() * 100);
      logData.heading = Math.floor(Math.random() * 360);
      break;
    case 'sim':
      logData.sim_number = allocation.user_id.phone || allocation.vehicle_id.sim_number || `98${Math.floor(Math.random() * 100000000)}`;
      logData.signal_strength = Math.floor(Math.random() * 5);
      logData.network_type = ['2G', '3G', '4G', '5G'][Math.floor(Math.random() * 4)];
      logData.connection_status = Math.random() > 0.1; // 90% chance of being connected
      break;
    case 'fastag':
      logData.toll_name = `Toll Plaza ${Math.floor(Math.random() * 10) + 1}`;
      logData.toll_amount = Math.floor(Math.random() * 500) + 50;
      logData.fastag_id = allocation.vehicle_id.fastag_id || `FT${Math.floor(Math.random() * 1000000)}`;
      logData.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
      break;
  }
  
  return logData;
};

/**
 * Generate logs for all active allocations
 */
const generateLogsForActiveAllocations = async () => {
  try {
    console.log('Generating logs for active allocations...');
    
    // Get all active task allocations
    const allocations = await TaskAllocation.find({ status: { $in: ['assigned', 'in_transit'] } })
      .populate('user_id')
      .populate('vehicle_id');
    
    if (allocations.length === 0) {
      console.log('No active allocations found');
      return;
    }
    
    console.log(`Found ${allocations.length} active allocations`);
    
    // Generate logs for each allocation
    for (const allocation of allocations) {
      // Randomly select which log types to generate
      const logTypes = ['gps', 'sim', 'fastag'];
      const selectedTypes = logTypes.filter(() => Math.random() > 0.3); // ~70% chance for each type
      
      // Ensure at least one type is selected
      if (selectedTypes.length === 0) {
        selectedTypes.push(logTypes[Math.floor(Math.random() * logTypes.length)]);
      }
      
      // Generate and save logs for selected types
      for (const logType of selectedTypes) {
        const logData = generateRandomLog(allocation, logType);
        if (logData) {
          const newLog = new UnifiedTracking(logData);
          await newLog.save();
          console.log(`Generated ${logType} log for allocation ${allocation._id}`);
        }
      }
    }
    
    console.log('Log generation completed');
  } catch (error) {
    console.error('Error generating logs:', error);
  }
};

/**
 * Run log generator once
 */
const runOnce = async () => {
  try {
    await generateLogsForActiveAllocations();
    mongoose.disconnect();
  } catch (error) {
    console.error('Error in log generator:', error);
    mongoose.disconnect();
    process.exit(1);
  }
};

/**
 * Run log generator at regular intervals
 * @param {Number} intervalSeconds - Interval in seconds
 */
const runAtIntervals = (intervalSeconds) => {
  console.log(`Starting log generator to run every ${intervalSeconds} seconds`);
  
  // Run immediately
  generateLogsForActiveAllocations();
  
  // Then run at intervals
  setInterval(generateLogsForActiveAllocations, intervalSeconds * 1000);
};

// Check command line arguments
if (process.argv.includes('--interval')) {
  const intervalIndex = process.argv.indexOf('--interval');
  const intervalSeconds = parseInt(process.argv[intervalIndex + 1]) || 30;
  runAtIntervals(intervalSeconds);
} else {
  // Run once by default
  runOnce();
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('Log generator terminated');
  mongoose.disconnect();
  process.exit(0);
});