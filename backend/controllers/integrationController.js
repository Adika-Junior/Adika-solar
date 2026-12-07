const Integration = require("../models/Integration");
const { encrypt } = require("../utils/encryption");
const { listRegisteredVendors, isVendorRegistered } = require("../integrations/registry");
const { VENDORS } = require("../integrations/vendors");
const { syncIntegration } = require("../integrations/syncIntegration");

const sanitizeIntegration = (integration) => {
  const obj = integration.toObject();
  delete obj.credentials_encrypted;
  return obj;
};

exports.listIntegrations = async (req, res) => {
  try {
    const integrations = await Integration.find({ user_id: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({
      success: true,
      data: integrations.map(sanitizeIntegration),
      supportedVendors: VENDORS,
      liveVendors: listRegisteredVendors(),
    });
  } catch (error) {
    console.error("List integrations error:", error.message);
    res.status(500).json({ success: false, message: "Error fetching integrations" });
  }
};

exports.linkIntegration = async (req, res) => {
  try {
    const { vendor, authType, credentials, externalSiteId } = req.body;

    if (!VENDORS.includes(vendor)) {
      return res.status(400).json({ success: false, message: "Unsupported vendor" });
    }
    if (!credentials || typeof credentials !== "object") {
      return res
        .status(400)
        .json({ success: false, message: "credentials object is required" });
    }

    const integration = await Integration.create({
      user_id: req.user.id,
      vendor,
      auth_type: authType || "api_key",
      credentials_encrypted: encrypt(JSON.stringify(credentials)),
      external_site_id: externalSiteId,
    });

    let message = "Integration saved. This vendor doesn't have a live sync adapter yet — credentials are stored for when it's added.";

    if (isVendorRegistered(vendor)) {
      try {
        await syncIntegration(integration);
        message = "Integration linked and synced successfully";
      } catch (err) {
        integration.status = "error";
        integration.last_error = err.message;
        await integration.save();
        message = `Integration saved, but the initial sync failed: ${err.message}`;
      }
    }

    res.status(201).json({ success: true, message, data: sanitizeIntegration(integration) });
  } catch (error) {
    console.error("Link integration error:", error.message);
    res.status(500).json({ success: false, message: "Error linking integration" });
  }
};

exports.unlinkIntegration = async (req, res) => {
  try {
    const integration = await Integration.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });
    if (!integration) {
      return res.status(404).json({ success: false, message: "Integration not found" });
    }
    await integration.deleteOne();
    res.json({ success: true, message: "Integration removed" });
  } catch (error) {
    console.error("Unlink integration error:", error.message);
    res.status(500).json({ success: false, message: "Error removing integration" });
  }
};

exports.syncIntegrationNow = async (req, res) => {
  try {
    const integration = await Integration.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });
    if (!integration) {
      return res.status(404).json({ success: false, message: "Integration not found" });
    }
    const results = await syncIntegration(integration);
    res.json({ success: true, message: "Sync complete", data: results });
  } catch (error) {
    console.error("Manual sync error:", error.message);
    res.status(500).json({ success: false, message: error.message || "Error syncing integration" });
  }
};
