const mongoose = require("mongoose");

const DeviceSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    integration_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Integration",
    },
    vendor_device_id: {
      type: String,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    geolocation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Geolocation",
    },
    capacity_kw: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "error"],
      default: "active",
    },
  },
  { timestamps: true }
);

DeviceSchema.index({ name: "text", location: "text" });

module.exports = mongoose.model("Device", DeviceSchema);
