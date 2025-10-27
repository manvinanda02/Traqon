/**
 * Generate Test Logs for Unified Tracking System
 * 
 * This script creates test logs directly without requiring existing allocations.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import models
const UnifiedTracking = require('../models/UnifiedTracking');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected for test log generation'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Generate test logs with mock IDs
const generateTestLogs = async () => {
  try {
    console.log('Generating test logs...');
    
    // Create mock IDs
    const mockUserId = new mongoose.Types.ObjectId();
    const mockVehicleId = new mongoose.Types.ObjectId();
    const mockTaskId = new mongoose.Types.ObjectId();
    
    // Delete existing logs
    await UnifiedTracking.deleteMany({});
    console.log('Cleared existing logs');
    
    const logs = [];
    const logTypes = ['gps', 'sim', 'fastag'];
    
    // Generate 30 logs (10 of each type)
    for (let i = 0; i < 30; i++) {
      const logType = logTypes[i % 3];
      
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
      
      // Create and save the log
      const newLog = new UnifiedTracking(logData);
      await newLog.save();
      logs.push(newLog);
    }
    
    console.log(`Successfully generated ${logs.length} test logs`);
    console.log(`Use these IDs for testing:`);
    console.log(`User ID: ${mockUserId}`);
    console.log(`Vehicle ID: ${mockVehicleId}`);
    console.log(`Task ID: ${mockTaskId}`);
    
  } catch (error) {
    console.error('Error generating test logs:', error);
  } finally {
    mongoose.disconnect();
    console.log('Database connection closed');
  }
};

// Run the script
generateTestLogs();