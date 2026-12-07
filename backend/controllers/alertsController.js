const Alert = require("../models/Alert");

const MANAGED_ROLES = ["admin", "manager", "technician"];

// Fetch active alerts — clients only see alerts for their own devices,
// admin/manager/technician roles see the whole fleet.
exports.getActiveAlerts = async (req, res) => {
  try {
    const query = { status: "active" };
    if (!MANAGED_ROLES.includes(req.user.role)) {
      query.user_id = req.user.id;
    }

    const alerts = await Alert.find(query).sort({ created_at: -1 });
    res.status(200).json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Resolve an alert
exports.resolveAlert = async (req, res) => {
  const { alert_id } = req.params;

  try {
    const alert = await Alert.findById(alert_id);
    if (!alert) return res.status(404).json({ message: "Alert not found" });

    if (!MANAGED_ROLES.includes(req.user.role) && String(alert.user_id) !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    alert.status = "resolved";
    alert.resolved_at = new Date();
    await alert.save();

    res.status(200).json({ message: "Alert resolved successfully", alert });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
