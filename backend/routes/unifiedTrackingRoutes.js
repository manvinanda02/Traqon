const express = require('express');
const router = express.Router();
const unifiedTrackingController = require('../controllers/unifiedTrackingController');
const authMiddleware = require('../middleware/authMiddleware');

// Get all logs by type
router.get('/logs', authMiddleware.verifyToken, unifiedTrackingController.getAllLogs);

// Get logs by user, vehicle, or task
router.get('/user/:userId', authMiddleware.verifyToken, unifiedTrackingController.getUserLogs);
router.get('/vehicle/:vehicleId', authMiddleware.verifyToken, unifiedTrackingController.getVehicleLogs);
router.get('/task/:taskId', authMiddleware.verifyToken, unifiedTrackingController.getTaskLogs);

// Create a new log entry
router.post('/create', authMiddleware.verifyToken, unifiedTrackingController.createLog);

// Generate random logs for testing (admin only)
router.post('/generate-random', authMiddleware.verifyToken, authMiddleware.isAdmin, unifiedTrackingController.generateRandomLogs);

// Get dashboard statistics
router.get('/stats', authMiddleware.verifyToken, unifiedTrackingController.getDashboardStats);

module.exports = router;