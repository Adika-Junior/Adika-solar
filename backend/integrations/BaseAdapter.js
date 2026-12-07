// Contract every vendor adapter implements. The sync scheduler and
// integrationController only ever talk to adapters through this shape —
// vendor-specific quirks (OAuth vs API key, rate limits, missing endpoints)
// stay inside each adapter, never leak into calling code.
class BaseAdapter {
  constructor(credentials) {
    if (new.target === BaseAdapter) {
      throw new Error("BaseAdapter is abstract and cannot be instantiated directly");
    }
    this.credentials = credentials;
  }

  // -> [{ externalId, name, raw }]
  async getSites() {
    throw new Error(`${this.constructor.name} must implement getSites()`);
  }

  // -> { powerW, timestamp, raw }
  async getRealtimePower(_siteId) {
    throw new Error(`${this.constructor.name} must implement getRealtimePower()`);
  }

  // -> [{ timestamp, energyWh }]
  async getHistoricalEnergy(_siteId, _range = {}) {
    throw new Error(`${this.constructor.name} must implement getHistoricalEnergy()`);
  }

  // -> [{ externalId, type, severity, message, occurredAt }]
  // Several vendors (SolarEdge, Growatt) have no public fault/alarm endpoint,
  // so the safe default is "no alerts" rather than throwing.
  async getAlerts(_siteId) {
    return [];
  }

  // OAuth vendors override this to refresh an expired access token.
  // API-key vendors leave the no-op default.
  async refreshAuth() {
    return this.credentials;
  }
}

// Every subclass must override this with its own capability metadata, e.g.:
// SolarEdgeAdapter.meta = { authType: "api_key", pollIntervalMinutes: 15, supportsRealtime: true, supportsAlerts: false }
BaseAdapter.meta = {
  authType: "api_key",
  pollIntervalMinutes: 60,
  supportsRealtime: false,
  supportsAlerts: false,
};

module.exports = BaseAdapter;
