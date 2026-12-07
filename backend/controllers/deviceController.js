const Device = require("../models/Device");

const MANAGED_ROLES = ["admin", "manager"];

exports.addDevice = async (req, res) => {
  try {
    const { name, location, capacity_kw } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "name is required" });
    }

    const device = await Device.create({
      user_id: req.user.id,
      name,
      location,
      capacity_kw,
    });

    res.status(201).json({ success: true, data: device });
  } catch (error) {
    console.error("Add device error:", error.message);
    res.status(500).json({ success: false, message: "Error creating device" });
  }
};

exports.getDevices = async (req, res) => {
  try {
    const query = MANAGED_ROLES.includes(req.user.role) ? {} : { user_id: req.user.id };
    const devices = await Device.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: devices });
  } catch (error) {
    console.error("Get devices error:", error.message);
    res.status(500).json({ success: false, message: "Error fetching devices" });
  }
};
