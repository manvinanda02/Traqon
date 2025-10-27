const express = require('express');
const router = express.Router();
const logGeneratorController = require('../controllers/logGeneratorController');
const authMiddleware = require('../middleware/authMiddleware');

// Create a new log entry
router.post('/generate', authMiddleware.verifyToken, logGeneratorController.generateLog);

module.exports = router;