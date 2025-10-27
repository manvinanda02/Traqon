/**
 * Initialize Unified Tracking System
 * 
 * This script creates initial test data for the unified tracking system.
 * Run this script to populate the database with sample logs.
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
  .then(() => console.log('MongoDB connected for initialization'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Generate sample logs
const generateSampleLogs = async () => {
  try {
    console.log('Generating sample logs...');
    
    // Get all task allocations
    const allocations = await TaskAllocation.find()
      .populate('user_id')
      .populate('vehicle_id');
    
    if (allocations.length === 0) {
      console.log('No allocations found. Please create allocations first.');
      return;
    }
    
    console.log(`Found ${allocations.length} allocations`);
    
    // Delete existing logs
    await UnifiedTracking.deleteMany({});
    console.log('Cleared existing logs');
    
    const logs = [];
    
    // Generate 50 sample logs
    for (let i = 0; i < 50; i++) {
      // Randomly select an allocation
      const allocation = allocations[Math.floor(Math.random() * allocations.length)];
      
      if (!allocation.user_id || !allocation.vehicle_id) {
        continue;
      }
      
      // Generate logs for all three types
      const logTypes = ['gps', 'sim', 'fastag'];
      
      for (const logType of logTypes) {
        // Generate random coordinates near the source/destination
        const baseLocation = Math.random() > 0.5 ? allocation.source : allocation.destination;
        const baseLat = baseLocation?.coordinates?.split(',')[0] || (Math.random() * 10 + 20);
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
          timestamp: new Date(Date.now() - Math.floor(Math.random() * 86400000)) // Random time in the last 24 hours
        };
        
        // Add type-specific fields
        switch (logType) {
          case 'gps':
            logData.speed = Math.floor(Math.random() * 100);
            logData.heading = Math.floor(Math.random() * 360);
            break;
          case 'sim':
            logData.sim_number = allocation.vehicle_id.sim_number || `98${Math.floor(Math.random() * 100000000)}`;
            logData.signal_strength = Math.floor(Math.random() * 5);
            logData.network_type = ['2G', '3G', '4G', '5G'][Math.floor(Math.random() * 4)];
            logData.connection_status = Math.random() > 0.1;
            break;
          case 'fastag':
            logData.toll_name = `Toll Plaza ${Math.floor(Math.random() * 10) + 1}`;
            logData.toll_amount = Math.floor(Math.random() * 500) + 50;
            logData.fastag_id = allocation.vehicle_id.fastag_id || `FT${Math.floor(Math.random() * 1000000)}`;
            logData.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
            break;
        }
        
        // Create and save the log
        const newLog = new UnifiedTracking(logData);
        await newLog.save();
        logs.push(newLog);
      }
    }
    
    console.log(`Successfully generated ${logs.length} sample logs`);
    
  } catch (error) {
    console.error('Error generating sample logs:', error);
  } finally {
    mongoose.disconnect();
    console.log('Database connection closed');
  }
};

// Run the initialization
generateSampleLogs();