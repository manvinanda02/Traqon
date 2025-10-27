const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const UserRequest = require("../models/UserRequests");
const dotenv = require("dotenv");
const Admin = require("../models/Admin");
const nodemailer = require("nodemailer");
const { check, validationResult } = require("express-validator");
const Vehicle = require("../models/Vehicle");

dotenv.config();

const router = express.Router();

// In-memory OTP store (use DB or Redis in production)
const otpStore = {};

// ✅ TEST ROUTE
router.get("/", (req, res) => {
  res.send("Auth API is working!");
});

// ✅ SIGNUP ROUTE
router.post(
  "/signup",
  [
    check("name", "Name is required").not().isEmpty(),
    check("email", "Valid email is required").isEmail(),
    check("phone", "Phone number must be 10-15 digits").isLength({ min: 10, max: 15 }).isNumeric(),
    check("driving_license", "License number is required").not().isEmpty(),
    check("address", "Address is required").not().isEmpty(),
  ],
  async (req, res) => {
    console.log("🔥 Signup request received:", req.body);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error("❌ Validation errors:", errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, driving_license, address } = req.body;

    try {
      const existingUser = await User.findOne({
        $or: [{ email }, { phone }, { driving_license }],
      });
      if (existingUser) {
        console.error("❌ User already exists with email, phone or driving license");
        return res.status(400).json({ message: "User already exists" });
       }

      const newRequest = new UserRequest({
        name,
        email,
        phone,
        driving_license,
        address,
        status: "Pending" // Default status
      });

      await newRequest.save();
      return res.status(201).json({ message: "Application submitted successfully" });
    } catch (error) {
      console.error("❌ Error during signup:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// ✅ REQUEST OTP
router.post("/request-otp", (req, res) => {
  console.log("🔔 OTP request received:", req.body);

  const { contact, role } = req.body;

  if (!contact || !role) {
    return res.status(400).json({ message: "Contact and role required" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[`${contact}_${role}`] = {
    otp,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  console.log("✅ OTP stored with key:", `${contact}_${role}`);
  console.log(`🔐 OTP for ${contact} (${role}): ${otp}`);
  // Here, send OTP via SMS/email in production

  res.json({ message: "OTP sent successfully" });
});

// ✅ LOGIN (with role logic)
router.post("/login", async (req, res) => {
  const { contact, password, otp, role } = req.body;

  console.log("🔥 Login attempt:", { contact, role });

  try {
    // 🔒 OTP-Based Login (User)
    if (role === "user") {
      console.log("Login request received for User:", { contact, otp });
      console.log("Current OTP Store:", otpStore);

      if (!otp || !contact) {
        return res.status(400).json({ message: "OTP and contact are required" });
      }

      const storedOtpData = otpStore[`${contact}_${role}`];
      console.log("Stored OTP Data:", storedOtpData);

      if (!storedOtpData || storedOtpData.otp !== otp || storedOtpData.expiresAt < Date.now()) {
        return res.status(401).json({ message: "Invalid or expired OTP" });
      }

      let user = await User.findOne({ $or: [{ email: contact }, { phone: contact }] });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Optional: Only allow active users
      if (!user.is_active) {
        return res.status(403).json({ message: "Your account is not active." });
      }

      const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });

      // Delete OTP after successful login
      delete otpStore[`${contact}_${role}`];

      return res.json({ 
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: 'user'
        }
      });
    }

    // 🔒 Password-Based Login (Admin)
    if (role === "admin") {
      if (!contact || !password) {
        return res.status(400).json({ message: "Contact and password are required" });
      }

      let admin = await Admin.findOne({ $or: [{ email: contact }, { phone: contact }] });
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }

      const isPasswordValid = await bcrypt.compare(password, admin.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid password" });
      }

      const token = jwt.sign({ 
        id: admin._id, 
        role: 'admin',
        email: admin.email 
      }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });

      return res.json({ 
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: 'admin'
        }
      });
    }

    res.status(400).json({ message: "Unsupported role" });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/admin/approve-request", async (req, res) => {
  const { requestId } = req.body;
  
  try {
    const request = await UserRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: "User request not found" });
    }

    // Create user WITHOUT password
    const newUser = new User({
      name: request.name,
      email: request.email,
      phone: request.phone,
      address: request.address,
      driving_license: request.driving_license,
      status: "Approved",
      // ✅ No password field here
    });

    await newUser.save();
    await request.deleteOne();

    return res.status(201).json({ message: "User approved and created successfully" });
  } catch (error) {
    console.error("Error approving user request:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// ✅ GET ALL PENDING USERS
router.get("/admin/pending-applications", async (req, res) => {
  try {
    const pendingUsers = await User.find({ status: "Pending" });
    res.json(pendingUsers);
  } catch (error) {
    console.error("❌ Error fetching pending applications:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ ADMIN SIGNUP
router.post("/admin/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new Admin({ name, email, password: hashedPassword });

    await newAdmin.save();
    res.status(201).json({ message: "Admin created successfully" });
  } catch (error) {
    console.error("❌ Error during admin signup:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ✅ CONTACT FORM
router.post("/contact", async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !phone || !message) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.CONTACT_RECEIVER,
      subject: "New Contact Form Submission",
      text: `You have a new contact form submission:\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message}`,
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Contact details sent successfully" });
  } catch (error) {
    console.error("❌ Error sending contact email:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ✅ USER REQUEST APPLICATION
router.post("/apply", async (req, res) => {
  try {
    console.log("Received application:", req.body);
    const { name, email, phone, address, driving_license, vehicle_number } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !address || !driving_license) {
      return res.status(400).json({ 
        message: "Missing required fields. Please provide name, email, phone, address, and driving license." 
      });
    }

    // Check for existing user with same email, phone, or license
    const existingUser = await UserRequest.findOne({
      $or: [{ email }, { phone }, { driving_license }]
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: "An application with this email, phone, or driving license already exists." 
      });
    }

    const newRequest = new UserRequest({
      name,
      email,
      phone,
      address,
      driving_license,
      vehicle_number: vehicle_number || null,
      status: "Pending"
    });

    await newRequest.save();
    console.log("Application saved successfully:", newRequest);
    res.status(201).json({ message: "Application submitted successfully" });
  } catch (error) {
    console.error("Error saving application:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get All Users
router.get("/users/all", async (req, res) => {
  try {
    console.log("Fetching all users...");
    const users = await User.find()
      .populate({
        path: 'vehicle_id',
        select: 'vehicle_number model type status'
      })
      .sort({ createdAt: -1 });
    
    console.log("Users found:", users.length);
    console.log("First user:", users[0]);
    console.log("First user vehicle:", users[0]?.vehicle_id);
    
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get All User Requests
router.get("/userRequest/all", async (req, res) => {
  try {
    console.log("Fetching all user requests...");
    const requests = await UserRequest.find().sort({ requested_at: -1 });
    console.log("Requests found:", requests.length);
    res.json(requests);
  } catch (error) {
    console.error("Error fetching user requests:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Create User (Admin only)
router.post("/users", async (req, res) => {
  try {
    console.log("Creating new user:", req.body);
    const { name, email, phone, address, driving_license, vehicle_number, u_status } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }, { driving_license }]
    });

    if (existingUser) {
      return res.status(400).json({ message: "User with this email, phone, or license already exists" });
    }

    // Create user first
    const newUser = new User({
      name,
      email,
      phone,
      address,
      driving_license,
      u_status: u_status || "Offline" // Default to Offline if not specified
    });

    // Save user first to get the _id
    await newUser.save();

    // If vehicle number is provided, create a vehicle and link it
    if (vehicle_number) {
      const newVehicle = new Vehicle({
        owner_id: newUser._id,
        vehicle_number,
        model: "Not Specified",
        type: "Truck",
        status: "Assigned"
      });
      await newVehicle.save();
      
      // Update user with vehicle reference
      newUser.vehicle_id = newVehicle._id;
      await newUser.save();
    }

    // Populate vehicle information before sending response
    await newUser.populate({
      path: 'vehicle_id',
      select: 'vehicle_number model type status'
    });

    console.log("User created successfully:", newUser);
    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get Single User
router.get("/users/:id", async (req, res) => {
  try {
    console.log("Fetching user profile for ID:", req.params.id);
    const user = await User.findById(req.params.id)
      .populate({
        path: 'vehicle_id',
        select: 'vehicle_number fastag_id model type v_status'
      });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    console.log("User found:", user);
    console.log("User vehicle:", user.vehicle_id);

    // Transform the response to include vehicle details
    const userResponse = {
      ...user.toObject(),
      vehicle_number: user.vehicle_id?.vehicle_number || 'Not assigned',
      fastag_id: user.vehicle_id?.fastag_id || 'Not assigned'
    };

    res.json(userResponse);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update User
router.put("/users/:id", async (req, res) => {
  try {
    console.log("Updating user:", req.params.id, req.body);
    const { name, email, phone, address, driving_license, vehicle_number, u_status } = req.body;
    
    // Check if user exists
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check for duplicate email/phone/license
    const existingUser = await User.findOne({
      $or: [
        { email, _id: { $ne: req.params.id } },
        { phone, _id: { $ne: req.params.id } },
        { driving_license, _id: { $ne: req.params.id } }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ message: "User with this email, phone, or license already exists" });
    }

    // Handle vehicle update
    if (vehicle_number) {
      // If user already has a vehicle, update it
      if (user.vehicle_id) {
        await Vehicle.findByIdAndUpdate(user.vehicle_id, {
          vehicle_number,
          status: "Assigned"
        });
      } else {
        // Create new vehicle if user doesn't have one
        const newVehicle = new Vehicle({
          owner_id: user._id,
          vehicle_number,
          model: "Not Specified",
          type: "Truck",
          status: "Assigned"
        });
        await newVehicle.save();
        user.vehicle_id = newVehicle._id;
      }
    }

    // Update user
    user.name = name;
    user.email = email;
    user.phone = phone;
    user.address = address;
    user.driving_license = driving_license;
    if (u_status) {
      user.u_status = u_status;
    }
    await user.save();

    // Populate vehicle information before sending response
    await user.populate({
      path: 'vehicle_id',
      select: 'vehicle_number model type status'
    });

    console.log("User updated successfully:", user);
    res.json({ message: "User updated successfully", user });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Delete User
router.delete("/users/:id", async (req, res) => {
  try {
    console.log("Deleting user:", req.params.id);
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.findByIdAndDelete(req.params.id);
    console.log("User deleted successfully");
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update User Request Status
router.put("/userRequest/:id/status", async (req, res) => {
  try {
    console.log("Updating request status:", req.params.id, req.body);
    const { status } = req.body;
    const request = await UserRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    request.status = status;
    await request.save();
    
    console.log("Request status updated successfully");
    res.json({ message: "Request status updated successfully", request });
  } catch (error) {
    console.error("Error updating request status:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Delete User Request
router.delete("/userRequest/:id", async (req, res) => {
  try {
    console.log("Deleting user request:", req.params.id);
    const request = await UserRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    await UserRequest.findByIdAndDelete(req.params.id);
    console.log("User request deleted successfully");
    res.json({ message: "User request deleted successfully" });
  } catch (error) {
    console.error("Error deleting user request:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Admin forgot password request
router.post("/admin/forgot-password-request", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[`${email}_admin_forgot`] = {
      otp,
      expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes expiry
    };
    console.log(`🔐 Admin Forgot Password OTP for ${email}: ${otp}`);

    // Respond success and STOP execution
    return res.json({ message: "OTP sent successfully" });

    // --- REMOVE or COMMENT OUT the email sending code below for local/testing ---
    // await transporter.sendMail(mailOptions);
    // res.json({ message: "OTP sent successfully to your email" });
  } catch (error) {
    console.error("Error during forgot password request:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
});

// Admin forgot password verification and reset
router.post("/admin/forgot-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: "Email, OTP and new password are required" });
  }

  try {
    // FIX: Use the correct key
    const storedOtpData = otpStore[`${email}_admin_forgot`];
    console.log("Stored OTP Data:", storedOtpData);

    if (!storedOtpData || storedOtpData.otp !== otp || storedOtpData.expiresAt < Date.now()) {
      return res.status(401).json({ message: "Invalid or expired OTP" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await admin.save();

    // Delete OTP after successful password reset
    delete otpStore[`${email}_admin_forgot`];

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Error during password reset:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Admin login route
router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign({ 
      id: admin._id, 
      role: 'admin',
      email: admin.email 
    }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    return res.json({ 
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error("❌ Admin login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;



