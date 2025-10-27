const express = require('express');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const { verifyToken } = require('../middleware/authMiddleware');
const TaskAllocation = require('../models/TaskAllocation');

const router = express.Router();

// Get available users for vehicle assignment
router.get('/available-users', verifyToken, async (req, res) => {
    try {
        console.log('=== Fetching Available Users ===');
        
        // Get all users first for debugging
        const allUsers = await User.find({});
        console.log('Total users in database:', allUsers.length);
        console.log('Sample of all users:', allUsers.slice(0, 3).map(u => ({
            name: u.name,
            email: u.email,
            is_active: u.is_active,
            u_status: u.u_status
        })));

        // Get users with active allocations
        const activeAllocations = await TaskAllocation.find({
            status: { $in: ['assigned', 'in_transit'] }
        }).select('user_id');
        const activeUserIds = activeAllocations.map(a => a.user_id);
        console.log('Users with active allocations:', activeUserIds.length);

        // Get available users
        const users = await User.find({
            is_active: true,
            u_status: { $in: ['Offline', 'Not Using'] },
            _id: { $nin: activeUserIds }
        })
        .select('name email phone vehicle_id is_online u_status is_active')
        .sort('name');

        console.log('Available users found:', users.length);
        if (users.length > 0) {
            console.log('Sample available users:', users.slice(0, 3).map(u => ({
                name: u.name,
                email: u.email,
                is_active: u.is_active,
                u_status: u.u_status
            })));
        } else {
            console.log('No available users found matching criteria');
        }

        res.json(users);
    } catch (err) {
        console.error('Error in /available-users route:', err);
        res.status(500).json({ 
            message: 'Error fetching available users', 
            error: err.message,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

// Debug route to check approved users
router.get('/debug/users', verifyToken, async (req, res) => {
    try {
        const users = await User.find({ status: 'Approved' });
        console.log('Approved users:', JSON.stringify(users, null, 2));
        res.json({ count: users.length, users });
    } catch (err) {
        console.error('Error fetching approved users:', err);
        res.status(500).json({ message: 'Error fetching users', error: err.message });
    }
});

// CREATE - Add a new vehicle
router.post('/add', verifyToken, async (req, res) => {
    let { vehicle_number, type, model, owner_id, v_status, fastag_id } = req.body;
    try {
        // If owner_id is provided, verify the user exists
        if (owner_id) {
            const userExists = await User.findById(owner_id);
            if (!userExists) {
                return res.status(400).json({ message: 'Selected user does not exist' });
            }
        }

        // If fastag_id is provided, verify it's unique
        if (fastag_id) {
            const existingFastag = await Vehicle.findOne({ fastag_id });
            if (existingFastag) {
                return res.status(400).json({ message: 'Fastag ID already registered with another vehicle' });
            }
        }

        // On-the-fly: If fastag_id is missing or empty, set to null
        if (!fastag_id || fastag_id === '') fastag_id = null;

        const vehicle = new Vehicle({
            owner_id: owner_id || null,
            vehicle_number,
            type,
            model,
            fastag_id,
            v_status: v_status || 'Available'
        });
        await vehicle.save();

        // Populate owner details before sending response
        await vehicle.populate({
            path: 'owner_id',
            select: 'name email phone is_online'
        });

        // Transform the response
        const transformedVehicle = {
            _id: vehicle._id,
            vehicle_number: vehicle.vehicle_number,
            type: vehicle.type,
            model: vehicle.model,
            fastag_id: vehicle.fastag_id,
            v_status: vehicle.v_status,
            owner: vehicle.owner_id ? {
                _id: vehicle.owner_id._id,
                name: vehicle.owner_id.name,
                email: vehicle.owner_id.email,
                phone: vehicle.owner_id.phone,
                is_online: vehicle.owner_id.is_online
            } : null,
            created_at: vehicle.created_at
        };

        res.json({ message: 'Vehicle added successfully', vehicle: transformedVehicle });
    } catch (err) {
        res.status(500).json({ message: 'Error adding vehicle', error: err.message });
    }
});

// READ - Get all vehicles with owner details
router.get('/', verifyToken, async (req, res) => {
    try {
        const vehicles = await Vehicle.find()
            .populate({
                path: 'owner_id',
                select: 'name email phone is_online',
                model: User
            });

        // Transform the response to include owner details in a cleaner format
        const transformedVehicles = vehicles.map(vehicle => ({
            _id: vehicle._id,
            vehicle_number: vehicle.vehicle_number,
            type: vehicle.type,
            model: vehicle.model,
            fastag_id: vehicle.fastag_id,
            v_status: vehicle.v_status,
            owner_id: vehicle.owner_id?._id || null,
            owner: vehicle.owner_id ? {
                _id: vehicle.owner_id._id,
                name: vehicle.owner_id.name,
                email: vehicle.owner_id.email,
                phone: vehicle.owner_id.phone,
                is_online: vehicle.owner_id.is_online
            } : null,
            created_at: vehicle.created_at
        }));

        res.json(transformedVehicles);
    } catch (err) {
        console.error('Error fetching vehicles:', err);
        res.status(500).json({ message: 'Error fetching vehicles', error: err.message });
    }
});

// READ - Get a single vehicle by ID with owner details
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const query = req.user.role === 'admin'
            ? { _id: req.params.id }
            : { _id: req.params.id, owner_id: req.user._id };
            
        const vehicle = await Vehicle.findOne(query)
            .populate({
                path: 'owner_id',
                select: 'name email phone is_online',
                model: User
            });

        if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

        // Transform the response
        const transformedVehicle = {
            _id: vehicle._id,
            vehicle_number: vehicle.vehicle_number,
            type: vehicle.type,
            model: vehicle.model,
            v_status: vehicle.v_status,
            owner: vehicle.owner_id ? {
                _id: vehicle.owner_id._id,
                name: vehicle.owner_id.name,
                email: vehicle.owner_id.email,
                phone: vehicle.owner_id.phone,
                is_online: vehicle.owner_id.is_online
            } : null,
            created_at: vehicle.created_at
        };

        res.json(transformedVehicle);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching vehicle', error: err.message });
    }
});

// UPDATE - Update a vehicle by ID
router.put('/:id', verifyToken, async (req, res) => {
    try {
        let { vehicle_number, type, model, v_status, owner_id, fastag_id } = req.body;

        // Validate required fields
        if (!vehicle_number || !type || !model) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Validate vehicle number format if provided
        if (vehicle_number) {
            const existingVehicle = await Vehicle.findOne({ 
                vehicle_number, 
                _id: { $ne: req.params.id } 
            });
            if (existingVehicle) {
                return res.status(400).json({ message: 'Vehicle number already exists' });
            }
        }

        // If fastag_id is provided, verify it's unique
        if (fastag_id) {
            const existingFastag = await Vehicle.findOne({ 
                fastag_id,
                _id: { $ne: req.params.id }
            });
            if (existingFastag) {
                return res.status(400).json({ message: 'Fastag ID already registered with another vehicle' });
            }
        }

        // If owner_id is provided, verify the user exists
        if (owner_id) {
            const userExists = await User.findById(owner_id);
            if (!userExists) {
                return res.status(400).json({ message: 'Selected user does not exist' });
            }
        }

        // On-the-fly: If fastag_id is missing or empty, set to null
        if (!fastag_id || fastag_id === '') fastag_id = null;

        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }

        const updateData = {
            vehicle_number,
            type,
            model,
            v_status: v_status || vehicle.v_status,
            owner_id: owner_id || vehicle.owner_id,
            fastag_id: fastag_id
        };

        const updatedVehicle = await Vehicle.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate({
            path: 'owner_id',
            select: 'name email phone is_online',
            model: User
        });

        // Transform the response
        const transformedVehicle = {
            _id: updatedVehicle._id,
            vehicle_number: updatedVehicle.vehicle_number,
            type: updatedVehicle.type,
            model: updatedVehicle.model,
            fastag_id: updatedVehicle.fastag_id,
            v_status: updatedVehicle.v_status,
            owner: updatedVehicle.owner_id ? {
                _id: updatedVehicle.owner_id._id,
                name: updatedVehicle.owner_id.name,
                email: updatedVehicle.owner_id.email,
                phone: updatedVehicle.owner_id.phone,
                is_online: updatedVehicle.owner_id.is_online
            } : null,
            created_at: updatedVehicle.created_at
        };

        res.json({ message: 'Vehicle updated successfully', vehicle: transformedVehicle });
    } catch (err) {
        console.error('Error updating vehicle:', err);
        res.status(500).json({ message: 'Error updating vehicle', error: err.message });
    }
});

// DELETE - Delete a vehicle by ID
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }

        await Vehicle.findByIdAndDelete(req.params.id);
        res.json({ message: 'Vehicle deleted successfully' });
    } catch (err) {
        console.error('Error deleting vehicle:', err);
        res.status(500).json({ message: 'Error deleting vehicle', error: err.message });
    }
});

module.exports = router;