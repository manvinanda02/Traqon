const Notification = require('../models/Notification');

// Create a new notification
exports.createNotification = async (userId, title, message, type = 'system', data = {}) => {
  try {
    console.log('Creating notification:', { userId, title, message, type, data });
    
    const notification = new Notification({
      user_id: userId,
      title,
      message,
      type,
      data
    });
    await notification.save();
    console.log('Notification saved to database:', notification);
    
    // Get the io instance
    const io = global.io;
    if (io) {
      console.log('Socket.IO instance found, emitting to user:', userId);
      // Emit to specific user
      io.to(userId.toString()).emit('notification', notification);
      console.log('Notification emitted via Socket.IO');
    } else {
      console.warn('No Socket.IO instance found');
    }
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Get all notifications for a user
exports.getUserNotifications = async (req, res) => {
  try {
    console.log('Fetching notifications for user:', req.params.userId);
    const notifications = await Notification.find({ user_id: req.params.userId })
      .sort({ created_at: -1 })
      .limit(50);
    console.log('Found notifications:', notifications.length);
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    console.log('Marking notification as read:', req.params.id);
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    );
    if (!notification) {
      console.warn('Notification not found:', req.params.id);
      return res.status(404).json({ message: 'Notification not found' });
    }
    console.log('Notification marked as read:', notification);
    res.json(notification);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Error updating notification', error: error.message });
  }
};

// Mark all notifications as read for a user
exports.markAllAsRead = async (req, res) => {
  try {
    console.log('Marking all notifications as read for user:', req.params.userId);
    const result = await Notification.updateMany(
      { user_id: req.params.userId, read: false },
      { read: true }
    );
    console.log('Update result:', result);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ message: 'Error updating notifications', error: error.message });
  }
}; 