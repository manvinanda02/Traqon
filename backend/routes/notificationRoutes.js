const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

// Get user's notifications
router.get('/user/:userId', notificationController.getUserNotifications);

// Mark notification as read
router.put('/:id/read', notificationController.markAsRead);

// Mark all notifications as read for a user
router.put('/user/:userId/read-all', notificationController.markAllAsRead);

module.exports = router; 