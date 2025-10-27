const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    company: {
      type: String,
      default: '',
    },
    designation: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      default: '',
    },
    profileImage: {
      type: String,
      default: null,
    },
    driving_license: { type: String, unique: true, required: true },
    vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', default: null },
    u_status: {
      type: String,
      enum: ["Online", "Offline", "Not Using", "Suspended"],
      default: "Offline"
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    role: {
      type: String,
      default: 'user',
    },
    last_active: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Add a pre-save middleware to validate u_status based on is_active
UserSchema.pre('save', function(next) {
  if (this.is_active) {
    // If user is active, u_status can only be Online or Offline
    if (!["Online", "Offline"].includes(this.u_status)) {
      this.u_status = "Offline";
    }
  } else {
    // If user is inactive, u_status can only be Not Using or Suspended
    if (!["Not Using", "Suspended"].includes(this.u_status)) {
      this.u_status = "Not Using";
    }
  }
  next();
});

// Add a pre-save middleware to update vehicle status when user status changes
UserSchema.pre('save', async function(next) {
  try {
    if (this.isModified('u_status')) {
      const Vehicle = mongoose.model('Vehicle');
      await Vehicle.updateStatusBasedOnUser(this._id, this.u_status);
    }
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model("User", UserSchema);
