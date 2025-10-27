const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const allocationController = require('../controllers/allocationController');

// CREATE
router.post('/', allocationController.createAllocation);
// READ all
router.get('/', allocationController.getAllAllocations);
// READ my allocations (this must be before '/:id')
router.get('/my', verifyToken, allocationController.getMyAllocations);
// READ by id
router.get('/:id', allocationController.getAllocationById);
// UPDATE
router.put('/:id', allocationController.updateAllocation);
// DELETE
router.delete('/:id', allocationController.deleteAllocation);

module.exports = router;