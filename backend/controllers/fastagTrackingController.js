const mongoose = require('mongoose');
const FastagTracking = require('../models/FastagTracking');
const FastagTransaction = require('../models/FastagTransaction');
const LocationHistory = require('../models/LocationHistory');
const TaskAllocation = require('../models/TaskAllocation');

// Helper function to populate tracking data
const populateTrackingData = async (tracking) => {
  if (!tracking) return null;
  
  return await FastagTracking.findById(tracking._id)
    .populate({
      path: 'task_id',
      populate: {
        path: 'vehicle_id',
        select: 'vehicle_number type model fastag_id'
      }
    })
    .populate('fastag_transaction_id');
};

exports.logFastagEvent = async (req, res) => {
  const { 
    task_id,
    toll_name,
    latitude, 
    longitude, 
    direction,
    amount
  } = req.body;

  try {
    // Verify task exists
    const task = await TaskAllocation.findById(task_id)
      .populate('vehicle_id');
    
    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        task_id
      });
    }

    // Create FastagTransaction if amount is provided
    let fastagTransaction = null;
    if (amount) {
      fastagTransaction = await FastagTransaction.create({
        task_id,
        toll_location: toll_name,
        amount,
        toll_type: 'National Highway',
        transaction_status: 'Success'
      });
    }

    // Save in FastagTracking collection
    const fastagLog = new FastagTracking({ 
      task_id,
      fastag_transaction_id: fastagTransaction?._id,
      toll_name,
      latitude, 
      longitude, 
      direction
    });
    await fastagLog.save();

    // Save in LocationHistory collection
    await LocationHistory.create({
      user_id: req.user ? req.user._id : new mongoose.Types.ObjectId(),
      task_id,
      vehicle_id: task.vehicle_id._id,
      latitude,
      longitude,
    });

    // Populate the response with related data
    const populatedLog = await populateTrackingData(fastagLog);

    res.json({ 
      message: "Fastag tracking logged successfully", 
      fastagLog: populatedLog
    });
  } catch (error) {
    console.error('Error in logFastagEvent:', error);
    res.status(500).json({ 
      message: "Error logging Fastag tracking", 
      error: error.message 
    });
  }
};

exports.getFastagLogs = async (req, res) => {
  try {
    const { taskId } = req.params;
    
    // Verify task exists
    const task = await TaskAllocation.findById(taskId);
    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        taskId
      });
    }

    const logs = await FastagTracking.find({ task_id: taskId })
      .sort("-timestamp");
    
    // Populate all logs
    const populatedLogs = await Promise.all(
      logs.map(log => populateTrackingData(log))
    );

    res.json(populatedLogs);
  } catch (error) {
    console.error('Error in getFastagLogs:', error);
    res.status(500).json({ 
      message: "Error fetching Fastag logs", 
      error: error.message 
    });
  }
};

exports.getLatestFastagEvent = async (req, res) => {
  try {
    const { taskId } = req.params;
    
    // Verify task exists
    const task = await TaskAllocation.findById(taskId);
    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        taskId
      });
    }

    const latestEvent = await FastagTracking.findOne({ task_id: taskId })
      .sort("-timestamp");
    
    if (!latestEvent) {
      return res.status(404).json({ 
        message: "No Fastag data found for this task",
        taskId
      });
    }
    
    // Populate the latest event
    const populatedEvent = await populateTrackingData(latestEvent);
    res.json(populatedEvent);
  } catch (error) {
    console.error('Error in getLatestFastagEvent:', error);
    res.status(500).json({ 
      message: "Error fetching latest Fastag event", 
      error: error.message 
    });
  }
};

exports.getFastagTransactions = async (req, res) => {
  try {
    const { taskId } = req.params;
    
    // Verify task exists
    const task = await TaskAllocation.findById(taskId);
    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        taskId
      });
    }

    const transactions = await FastagTransaction.find({ task_id: taskId })
      .populate({
        path: 'task_id',
        populate: {
          path: 'vehicle_id',
          select: 'vehicle_number type model fastag_id'
        }
      })
      .sort("-timestamp");

    res.json(transactions);
  } catch (error) {
    console.error('Error in getFastagTransactions:', error);
    res.status(500).json({ 
      message: "Error fetching Fastag transactions", 
      error: error.message 
    });
  }
};

// Get Fastag logs for the logged-in user
exports.getMyFastagLogs = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Find all TaskAllocations for this user
    const userTasks = await TaskAllocation.find({ user_id: userId }).select('_id');
    const userTaskIds = userTasks.map(t => t._id);

    // Find all FastagTracking logs where task_id is in user's tasks
    const logs = await FastagTracking.find({ task_id: { $in: userTaskIds } })
      .populate({
        path: 'task_id',
        populate: {
          path: 'vehicle_id',
          select: 'vehicle_number type model fastag_id'
        }
      })
      .populate('fastag_transaction_id')
      .sort('-timestamp');

    res.json(logs);
  } catch (error) {
    console.error('Error in getMyFastagLogs:', error);
    res.status(500).json({ message: 'Error fetching Fastag logs', error: error.message });
  }
};