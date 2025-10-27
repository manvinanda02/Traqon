const TaskAllocation = require('../models/TaskAllocation');
const User = require('../models/User');
const { createNotification } = require('./notificationController');

// CREATE allocation
exports.createAllocation = async (req, res) => {
  try {
    console.log('Creating allocation with data:', req.body);
    const user = await User.findById(req.body.user_id);
    if (!user) {
      console.error('User not found with ID:', req.body.user_id);
      return res.status(404).json({ message: 'User not found' });
    }
    console.log('Found user:', user);

    const status = user.is_online ? 'in_transit' : 'assigned';
    const allocation = new TaskAllocation({
      user_id: req.body.user_id,
      vehicle_id: req.body.vehicle_id,
      date: req.body.date,
      source: {
        location: req.body.source.location,
        coordinates: req.body.source.coordinates
      },
      destination: {
        location: req.body.destination.location,
        coordinates: req.body.destination.coordinates
      },
      status
    });
    await allocation.save();
    console.log('Allocation saved:', allocation);

    // Populate user and vehicle details
    await allocation.populate([
      { path: 'user_id', select: 'name email is_online' },
      { path: 'vehicle_id', select: 'vehicle_number model' }
    ]);
    console.log('Populated allocation:', allocation);

    // Create notification for the user
    try {
      console.log('Creating notification for user:', req.body.user_id);
      const notification = await createNotification(
        req.body.user_id,
        'New Task Allocated',
        `You have been assigned a new task from ${allocation.source.location} to ${allocation.destination.location}`,
        'task_allocation',
        {
          allocation_id: allocation._id,
          source: allocation.source.location,
          destination: allocation.destination.location,
          vehicle: allocation.vehicle_id.vehicle_number
        }
      );
      console.log('Notification created successfully:', notification);
    } catch (notificationError) {
      console.error('Error creating notification:', notificationError);
    }

    res.status(201).json(allocation);
  } catch (error) {
    console.error('Error in createAllocation:', error);
    res.status(400).json({ message: 'Error creating allocation', error: error.message });
  }
};

// READ all allocations
exports.getAllAllocations = async (req, res) => {
  try {
    const allocations = await TaskAllocation.find()
      .populate('user_id', 'name email phone is_online')
      .populate('vehicle_id', 'vehicle_number type model fastag_id')
      .sort({ created_at: -1 });
    const updatedAllocations = allocations.map(allocation => {
      const allocationObj = allocation.toObject();
      if (allocationObj.status === 'in_transit' && !allocationObj.user_id.is_online) {
        allocationObj.status = 'assigned';
      }
      return allocationObj;
    });
    res.json(updatedAllocations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching allocations', error: error.message });
  }
};

// READ allocation by ID
exports.getAllocationById = async (req, res) => {
  try {
    const allocation = await TaskAllocation.findById(req.params.id)
      .populate('user_id', 'name email phone is_online')
      .populate('vehicle_id', 'vehicle_number type model fastag_id');
    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });
    const allocationObj = allocation.toObject();
    if (allocationObj.status === 'in_transit' && !allocationObj.user_id.is_online) {
      allocationObj.status = 'assigned';
    }
    res.json(allocationObj);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching allocation', error: error.message });
  }
};

// UPDATE allocation
exports.updateAllocation = async (req, res) => {
  try {
    const updateFields = {};
    if (req.body.status) updateFields.status = req.body.status;
    // Add other fields you want to allow updating

    const allocation = await require('../models/TaskAllocation').findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    ).populate('user_id', 'name email is_online')
     .populate('vehicle_id', 'vehicle_number model');

    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });

    res.json(allocation);
  } catch (error) {
    res.status(400).json({ message: 'Error updating allocation', error: error.message });
  }
};

// DELETE allocation
exports.deleteAllocation = async (req, res) => {
  try {
    const allocation = await TaskAllocation.findByIdAndDelete(req.params.id);
    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });
    res.json({ message: 'Allocation deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting allocation', error: error.message });
  }
};

// READ my allocations
exports.getMyAllocations = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    const allocations = await require('../models/TaskAllocation').find({ user_id: userId })
      .populate('vehicle_id', 'vehicle_number type model fastag_id')
      .sort({ created_at: -1 });
    res.json(allocations);
  } catch (error) {
    console.error('Error fetching user allocations:', error);
    res.status(500).json({ message: 'Error fetching allocation', error: error.message });
  }
};