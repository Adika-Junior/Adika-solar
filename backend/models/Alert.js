const mongoose = require("mongoose");

const AlertSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  device_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Device",
    required: true,
  },
  alert_type: { type: String, required: true },
  severity: {
    type: String,
    enum: ["info", "warning", "critical"],
    default: "warning",
  },
  status: { type: String, enum: ["active", "resolved"], default: "active" },
  created_at: { type: Date, default: Date.now },
  resolved_at: { type: Date },
});

AlertSchema.index({ user_id: 1, status: 1 });

module.exports = mongoose.model("Alert", AlertSchema);
