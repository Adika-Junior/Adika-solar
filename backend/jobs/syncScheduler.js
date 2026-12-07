const cron = require("node-cron");
const Integration = require("../models/Integration");
const { getAdapterClass, listRegisteredVendors } = require("../integrations/registry");
const { syncIntegration } = require("../integrations/syncIntegration");

// One cron job per polling tier. Which tier a vendor belongs to comes from
// its adapter's static `meta.pollIntervalMinutes` — the scheduler never
// hardcodes a vendor name, so adding a new adapter just means picking the
// closest existing tier (or adding one) in its `meta`.
const TIER_CRON = {
  15: "*/15 * * * *",
  60: "0 * * * *",
  360: "0 */6 * * *",
  1440: "0 3 * * *",
};

async function runSyncTier(tierMinutes) {
  const vendorsInTier = listRegisteredVendors().filter(
    (vendor) => getAdapterClass(vendor).meta.pollIntervalMinutes === tierMinutes
  );
  if (!vendorsInTier.length) return;

  const integrations = await Integration.find({
    vendor: { $in: vendorsInTier },
    status: { $ne: "revoked" },
  });

  for (const integration of integrations) {
    try {
      await syncIntegration(integration);
    } catch (err) {
      integration.status = "error";
      integration.last_error = err.message;
      await integration.save().catch(() => {});
      console.error(
        `Sync failed for integration ${integration._id} (${integration.vendor}):`,
        err.message
      );
    }
  }
}

function startSyncScheduler() {
  Object.entries(TIER_CRON).forEach(([tierMinutes, expression]) => {
    cron.schedule(expression, () => runSyncTier(Number(tierMinutes)));
  });
}

module.exports = { startSyncScheduler, runSyncTier };
