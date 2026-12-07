const { decrypt } = require("../utils/encryption");
const { createAdapter, isVendorRegistered } = require("./registry");
const Device = require("../models/Device");
const PanelMetrics = require("../models/PanelMetrics");
const Alert = require("../models/Alert");

// Pulls current data for every site under one Integration, upserting a Device
// per remote site and recording a PanelMetrics snapshot + any open alerts.
// Shared by the manual "sync now" endpoint and the cron scheduler so both
// paths behave identically.
async function syncIntegration(integration) {
  if (!isVendorRegistered(integration.vendor)) {
    throw new Error(`No adapter registered for vendor "${integration.vendor}"`);
  }

  const credentials = JSON.parse(decrypt(integration.credentials_encrypted));
  const adapter = createAdapter(integration.vendor, credentials);

  const sites = await adapter.getSites();
  const results = [];

  for (const site of sites) {
    const device = await Device.findOneAndUpdate(
      { integration_id: integration._id, vendor_device_id: site.externalId },
      {
        $setOnInsert: {
          user_id: integration.user_id,
          integration_id: integration._id,
          vendor_device_id: site.externalId,
        },
        $set: { name: site.name || `${integration.vendor} site ${site.externalId}` },
      },
      { upsert: true, new: true }
    );

    const [power, alerts] = await Promise.all([
      adapter.getRealtimePower(site.externalId).catch(() => null),
      adapter.getAlerts(site.externalId).catch(() => []),
    ]);

    if (power) {
      await PanelMetrics.create({
        user_id: integration.user_id,
        device_id: device._id,
        current_output: power.powerW || 0,
        peak_output: power.powerW || 0,
        system_efficiency: 0,
        temperature: 0,
        energy_saved: 0,
      });
    }

    for (const a of alerts) {
      await Alert.findOneAndUpdate(
        {
          user_id: integration.user_id,
          device_id: device._id,
          alert_type: a.type,
          status: "active",
        },
        {
          $setOnInsert: {
            user_id: integration.user_id,
            device_id: device._id,
            alert_type: a.type,
            severity: a.severity || "warning",
          },
        },
        { upsert: true }
      );
    }

    results.push({ deviceId: device._id, externalId: site.externalId, power });
  }

  integration.status = "active";
  integration.last_synced_at = new Date();
  integration.last_error = undefined;
  await integration.save();

  return results;
}

module.exports = { syncIntegration };
