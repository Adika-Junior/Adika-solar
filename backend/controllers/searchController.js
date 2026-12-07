const Device = require("../models/Device");
const Alert = require("../models/Alert");

const MANAGED_ROLES = ["admin", "manager"];

// Scoped to Devices/Sites + Alerts — the core monitoring entities. User search
// is a separate, admin-only surface (see userController.getUsers).
exports.search = async (req, res) => {
  try {
    const { q, type } = req.query;
    if (!q || !String(q).trim()) {
      return res.status(400).json({ success: false, message: "q is required" });
    }

    const scopeQuery = MANAGED_ROLES.includes(req.user.role) ? {} : { user_id: req.user.id };
    const results = { success: true };

    if (!type || type === "device") {
      results.devices = await Device.find({
        ...scopeQuery,
        $text: { $search: q },
      })
        .limit(20)
        .select("name location status capacity_kw");
    }

    if (!type || type === "alert") {
      results.alerts = await Alert.find({
        ...scopeQuery,
        status: "active",
        alert_type: { $regex: q, $options: "i" },
      })
        .limit(20)
        .select("alert_type severity status created_at device_id");
    }

    res.json(results);
  } catch (error) {
    console.error("Search error:", error.message);
    res.status(500).json({ success: false, message: "Error performing search" });
  }
};
