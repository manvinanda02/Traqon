const express = require("express");
const UserRequest = require("../models/UserRequests");
const User = require("../models/User");
const Vehicle = require("../models/Vehicle");

const router = express.Router();

// GET all user requests
router.get("/all", async (req, res) => {
  try {
    const requests = await UserRequest.find();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT update status (approve/reject) of a request
router.put("/:id/status", async (req, res) => {
  const { status } = req.body;
  try {
    const request = await UserRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (status === "Approved") {
      // Create vehicle first if vehicle number exists
      let vehicleId = null;
      if (request.vehicle_number) {
        const newVehicle = new Vehicle({
          vehicle_number: request.vehicle_number,
          model: "Not Specified",
          type: "Truck",
          status: "Assigned"
        });
        const savedVehicle = await newVehicle.save();
        vehicleId = savedVehicle._id;
        console.log("New vehicle created:", savedVehicle);
      }

      // Create user with vehicle_id reference and default status
      const newUser = new User({
        name: request.name,
        email: request.email,
        phone: request.phone,
        address: request.address,
        driving_license: request.driving_license,
        vehicle_id: vehicleId,
        u_status: "Offline", // Default status for new approved users
        is_active: true // Set as active by default
      });

      // Save user
      const savedUser = await newUser.save();
      console.log("New user created:", savedUser);

      // If vehicle was created, update its owner_id
      if (vehicleId) {
        await Vehicle.findByIdAndUpdate(vehicleId, {
          owner_id: savedUser._id
        });
        console.log("Vehicle updated with owner:", savedUser._id);
      }

      // Delete the request
      await request.deleteOne();
      return res.json({ 
        message: "User approved and created",
        user: savedUser,
        vehicle: vehicleId ? await Vehicle.findById(vehicleId) : null
      });
    } else if (status === "Rejected") {
      request.status = "Rejected";
      await request.save();
      return res.json({ message: "Request rejected" });
    } else {
      return res.status(400).json({ message: "Invalid status" });
    }
  } catch (err) {
    console.error("Error in status update:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET all users
router.get("/users/all", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;