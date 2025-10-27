const UnifiedTracking = require('../models/UnifiedTracking');
const TaskAllocation = require('../models/TaskAllocation');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const mongoose = require('mongoose');

// Get all logs for a specific user
exports.getUserLogs = async (req, res) => {
  try {
    const { userId } = req.params;
    const { logType, limit = 50, skip = 0 } = req.query;
    
    const query = { user_id: userId };
    
    // Filter by log type if provided
    if (logType && ['gps', 'sim', 'fastag'].includes(logType)) {
      query.log_type = logType;
    }
    
    const logs = await UnifiedTracking.find(query)
      .sort({ timestamp: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .populate('vehicle_id', 'vehicle_number type model fastag_id')
      .populate('task_id', 'source destination status');
      
    return res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching user logs:', error);
    return res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};

// Get all logs for a specific vehicle
exports.getVehicleLogs = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const { logType, limit = 50, skip = 0 } = req.query;
    
    const query = { vehicle_id: vehicleId };
    
    // Filter by log type if provided
    if (logType && ['gps', 'sim', 'fastag'].includes(logType)) {
      query.log_type = logType;
    }
    
    const logs = await UnifiedTracking.find(query)
      .sort({ timestamp: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .populate('user_id', 'name email phone')
      .populate('task_id', 'source destination status');
      
    return res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching vehicle logs:', error);
    return res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};

// Get all logs for a specific task allocation
exports.getTaskLogs = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { logType, limit = 50, skip = 0 } = req.query;
    
    const query = { task_id: taskId };
    
    // Filter by log type if provided
    if (logType && ['gps', 'sim', 'fastag'].includes(logType)) {
      query.log_type = logType;
    }
    
    const logs = await UnifiedTracking.find(query)
      .sort({ timestamp: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .populate('user_id', 'name email phone')
      .populate('vehicle_id', 'vehicle_number type model fastag_id');
      
    return res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching task logs:', error);
    return res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};

// Create a new log entry
exports.createLog = async (req, res) => {
  try {
    const { 
      user_id, 
      vehicle_id, 
      task_id, 
      log_type, 
      latitude, 
      longitude,
      ...otherFields 
    } = req.body;
    
    // Validate required fields
    if (!user_id || !vehicle_id || !task_id || !log_type || !latitude || !longitude) {
      return res.status(400).json({ 
        message: 'Missing required fields', 
        required: ['user_id', 'vehicle_id', 'task_id', 'log_type', 'latitude', 'longitude'] 
      });
    }
    
    // Validate log type
    if (!['gps', 'sim', 'fastag'].includes(log_type)) {
      return res.status(400).json({ message: 'Invalid log type. Must be gps, sim, or fastag' });
    }
    
    // Create the log entry
    const newLog = new UnifiedTracking({
      user_id,
      vehicle_id,
      task_id,
      log_type,
      latitude,
      longitude,
      ...otherFields,
      timestamp: otherFields.timestamp || new Date()
    });
    
    await newLog.save();
    
    return res.status(201).json(newLog);
  } catch (error) {
    console.error('Error creating log entry:', error);
    return res.status(500).json({ message: 'Failed to create log entry', error: error.message });
  }
};

// Generate random logs for testing/simulation
exports.generateRandomLogs = async (req, res) => {
  try {
    const { count = 1 } = req.body;
    
    // Get all active task allocations
    const allocations = await TaskAllocation.find({ status: { $in: ['assigned', 'in_transit'] } })
      .populate('user_id')
      .populate('vehicle_id');
    
    if (allocations.length === 0) {
      return res.status(404).json({ message: 'No active allocations found' });
    }
    
    const logs = [];
    
    for (let i = 0; i < count; i++) {
      // Randomly select an allocation
      const allocation = allocations[Math.floor(Math.random() * allocations.length)];
      
      if (!allocation.user_id || !allocation.vehicle_id) {
        continue;
      }
      
      // Randomly select log type
      const logTypes = ['gps', 'sim', 'fastag'];
      const logType = logTypes[Math.floor(Math.random() * logTypes.length)];
      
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
          logData.toll_amount = Math.floor(Math.random() * 500) + 50; // Random amount between 50 and 550
          logData.fastag_id = allocation.vehicle_id.fastag_id || `FT${Math.floor(Math.random() * 1000000)}`;
          logData.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
          console.log('Generated Fastag log:', logData); // Debug log
          break;
      }
      
      // Create and save the log
      const newLog = new UnifiedTracking(logData);
      await newLog.save();
      logs.push(newLog);
    }
    
    return res.status(201).json({ 
      message: `Successfully generated ${logs.length} random logs`,
      logs 
    });
  } catch (error) {
    console.error('Error generating random logs:', error);
    return res.status(500).json({ message: 'Failed to generate logs', error: error.message });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const stats = {
      totalLogs: await UnifiedTracking.countDocuments(),
      logsByType: {
        gps: await UnifiedTracking.countDocuments({ log_type: 'gps' }),
        sim: await UnifiedTracking.countDocuments({ log_type: 'sim' }),
        fastag: await UnifiedTracking.countDocuments({ log_type: 'fastag' })
      },
      recentLogs: await UnifiedTracking.find()
        .sort({ timestamp: -1 })
        .limit(5)
        .populate('user_id', 'name')
        .populate('vehicle_id', 'vehicle_number')
    };
    
    return res.status(200).json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
};

// Get all logs by type
exports.getAllLogs = async (req, res) => {
  try {
    const { logType } = req.query;
    const query = logType ? { log_type: logType } : {};
    
    const logs = await UnifiedTracking.find(query)
      .sort({ timestamp: -1 })
      .populate('user_id', 'name phone email')
      .populate('vehicle_id', 'vehicle_number type model fastag_id')
      .populate('task_id', 'source destination status');
    
    console.log('Fetched logs:', logs.length);
    if (logType === 'fastag') {
      console.log('Sample Fastag log:', logs[0]);
    }
    
    return res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    return res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};