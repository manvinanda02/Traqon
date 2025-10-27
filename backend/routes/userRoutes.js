const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const { updateUserStatus } = require('../controllers/userController');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/profile-images');
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only .png, .jpg and .jpeg format allowed!'));
  }
});

// User authentication check
router.use(verifyToken);

// Get user profile
router.get('/profile/:userId', async (req, res) => {
  try {
    // Verify that the requesting user is accessing their own profile
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ message: 'Not authorized to access this profile' });
    }

    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile/:userId', async (req, res) => {
  try {
    const { name, email, phone, company, designation, address } = req.body;
    
    // Verify that the requesting user is updating their own profile
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    // Check if email or phone is already taken by another user
    const existingUser = await User.findOne({
      $or: [
        { email, _id: { $ne: req.params.userId } },
        { phone, _id: { $ne: req.params.userId } }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email or phone number already in use' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { name, email, phone, company, designation, address },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload profile image
router.post('/profile/:userId/image', upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Verify that the requesting user is updating their own profile image
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ message: 'Not authorized to update this profile image' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { profileImage: `/uploads/profile-images/${req.file.filename}` },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ 
      message: 'Profile image updated successfully',
      profileImage: user.profileImage
    });
  } catch (error) {
    console.error('Error uploading profile image:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/users/:id/status
router.patch('/:id/status', updateUserStatus);

module.exports = router;