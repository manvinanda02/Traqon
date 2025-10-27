//shipments.js
const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authMiddleware');
const Shipment = require('../models/Shipment');

// GET /api/user/:userId/shipments
router.get('/user/:userId/shipments', authenticateToken, async (req, res) => {
  // Only allow if logged-in user's id matches requested userId
  if (req.user.id !== req.params.userId) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  try {
    const shipments = await Shipment.find({ user: req.params.userId });
    res.json(shipments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;