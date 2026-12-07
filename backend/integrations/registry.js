const SolarEdgeAdapter = require("./adapters/solarEdgeAdapter");

// Add one entry here per vendor as its adapter is implemented. Vendors listed
// in ./vendors.js but absent here can still have an Integration record saved
// (credentials stored for later) — they just can't sync until an adapter lands.
const REGISTRY = {
  solaredge: SolarEdgeAdapter,
};

function isVendorRegistered(vendor) {
  return Boolean(REGISTRY[vendor]);
}

function getAdapterClass(vendor) {
  const AdapterClass = REGISTRY[vendor];
  if (!AdapterClass) {
    throw new Error(`No adapter registered for vendor "${vendor}"`);
  }
  return AdapterClass;
}

function createAdapter(vendor, credentials) {
  const AdapterClass = getAdapterClass(vendor);
  return new AdapterClass(credentials);
}

function listRegisteredVendors() {
  return Object.keys(REGISTRY);
}

module.exports = {
  isVendorRegistered,
  getAdapterClass,
  createAdapter,
  listRegisteredVendors,
};
