const UnifiedTracking = require('../models/UnifiedTracking');
const TaskAllocation = require('../models/TaskAllocation');
const mongoose = require('mongoose');

// Generate a single log entry
exports.generateLog = async (req, res) => {
  try {
    const { log_type, user_id, vehicle_id, task_id } = req.body;
    
    if (!log_type || !user_id || !vehicle_id || !task_id) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields' 
      });
    }
    
    // Generate random coordinates
    const latitude = 20 + Math.random() * 10;
    const longitude = 70 + Math.random() * 10;
    
    // Create log object with common fields
    const logData = {
      user_id,
      vehicle_id,
      task_id,
      log_type,
      latitude,
      longitude,
      timestamp: new Date()
    };
    
    // Add type-specific fields
    switch (log_type) {
      case 'gps':
        logData.speed = Math.floor(Math.random() * 100);
        logData.heading = Math.floor(Math.random() * 360);
        break;
      case 'sim':
        logData.sim_number = req.body.sim_number || `98${Math.floor(Math.random() * 100000000)}`;
        logData.signal_strength = Math.floor(Math.random() * 5);
        logData.network_type = ['2G', '3G', '4G', '5G'][Math.floor(Math.random() * 4)];
        logData.connection_status = Math.random() > 0.1;
        break;
      case 'fastag':
        logData.fastag_id = req.body.fastag_id || `FT${Math.floor(Math.random() * 1000000)}`;
        logData.toll_name = `Toll Plaza ${Math.floor(Math.random() * 10) + 1}`;
        logData.toll_amount = Math.floor(Math.random() * 500) + 50;
        logData.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
        break;
    }
    
    // Create and save the log
    const newLog = new UnifiedTracking(logData);
    await newLog.save();
    
    return res.status(201).json({
      success: true,
      message: `${log_type.toUpperCase()} log created successfully`,
      log: newLog
    });
  } catch (error) {
    console.error('Error generating log:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate log',
      error: error.message
    });
  }
};