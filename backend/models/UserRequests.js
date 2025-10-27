const mongoose = require("mongoose");

const UserRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },
    address: { type: String },
    driving_license: { type: String, required: true, unique: true },
    vehicle_number: { type: String, default: null },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    requested_at: { type: Date, default: Date.now }
  },
  { timestamps: false }
);

module.exports = mongoose.model("UserRequest", UserRequestSchema);
