const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const { exec } = require('child_process');
const path = require('path');
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const jwt = require('jsonwebtoken');

// Admin registration route - should be before authentication middleware
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new admin
    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
      phone
    });

    await newAdmin.save();

    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ message: 'Error registering admin', error: error.message });
  }
});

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

// Admin authentication check - after login and register routes
router.use(verifyToken, isAdmin);

// Get admin profile
router.get('/profile/:adminId', async (req, res) => {
  try {
    // Verify that the requesting admin is accessing their own profile
    if (req.user.id !== req.params.adminId) {
      return res.status(403).json({ message: 'Not authorized to access this profile' });
    }

    const admin = await Admin.findById(req.params.adminId).select('-password');
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    res.json(admin);
  } catch (error) {
    console.error('Error fetching admin profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update admin profile
router.put('/profile/:adminId', async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    
    // Verify that the requesting admin is updating their own profile
    if (req.user.id !== req.params.adminId) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }
    
    // Check if email or phone is already taken by another admin
    const existingAdmin = await Admin.findOne({
      $or: [
        { email, _id: { $ne: req.params.adminId } },
        { phone, _id: { $ne: req.params.adminId } }
      ]
    });

    if (existingAdmin) {
      return res.status(400).json({ message: 'Email or phone number already in use' });
    }

    const admin = await Admin.findByIdAndUpdate(
      req.params.adminId,
      { name, email, phone },
      { new: true }
    ).select('-password');

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.json(admin);
  } catch (error) {
    console.error('Error updating admin profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update admin password
router.put('/profile/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    const admin = await Admin.findById(req.user.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    admin.password = hashedPassword;
    await admin.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error updating password:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate logs for allocations endpoint
router.post('/generate-logs-for-allocations', (req, res) => {
  const scriptPath = path.join(__dirname, '../scripts/generateLogsForAllocations.js');
  
  exec(`node ${scriptPath}`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error executing script: ${error}`);
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to generate logs', 
        error: error.message 
      });
    }
    
    console.log(`Script output: ${stdout}`);
    if (stderr) console.error(`Script errors: ${stderr}`);
    
    return res.status(200).json({ 
      success: true, 
      message: 'Logs generated successfully for all allocations' 
    });
  });
});

// Upload admin profile image
router.post('/profile/:adminId/image', upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Verify that the requesting admin is updating their own profile image
    if (req.user.id !== req.params.adminId) {
      return res.status(403).json({ message: 'Not authorized to update this profile image' });
    }

    const admin = await Admin.findByIdAndUpdate(
      req.params.adminId,
      { profileImage: `/uploads/profile-images/${req.file.filename}` },
      { new: true }
    ).select('-password');

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.json({ 
      message: 'Profile image updated successfully',
      profileImage: admin.profileImage
    });
  } catch (error) {
    console.error('Error uploading profile image:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;