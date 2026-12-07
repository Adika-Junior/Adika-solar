const axios = require("axios");
const BaseAdapter = require("../BaseAdapter");

const BASE_URL = "https://monitoringapi.solaredge.com";

function formatDate(date) {
  const d = date ? new Date(date) : new Date();
  return d.toISOString().slice(0, 10);
}

class SolarEdgeAdapter extends BaseAdapter {
  constructor(credentials) {
    super(credentials);
    if (!credentials?.apiKey) {
      throw new Error("SolarEdge adapter requires credentials.apiKey");
    }
  }

  async getSites() {
    const { data } = await axios.get(`${BASE_URL}/sites/list`, {
      params: { api_key: this.credentials.apiKey },
    });
    return (data?.sites?.site || []).map((site) => ({
      externalId: String(site.id),
      name: site.name,
      raw: site,
    }));
  }

  async getRealtimePower(siteId) {
    const { data } = await axios.get(`${BASE_URL}/site/${siteId}/overview`, {
      params: { api_key: this.credentials.apiKey },
    });
    const overview = data?.overview;
    return {
      powerW: overview?.currentPower?.power ?? null,
      timestamp: overview?.lastUpdateTime ? new Date(overview.lastUpdateTime) : new Date(),
      raw: overview,
    };
  }

  async getHistoricalEnergy(siteId, { start, end, timeUnit = "DAY" } = {}) {
    const { data } = await axios.get(`${BASE_URL}/site/${siteId}/energy`, {
      params: {
        api_key: this.credentials.apiKey,
        startDate: formatDate(start),
        endDate: formatDate(end),
        timeUnit,
      },
    });
    return (data?.energy?.values || []).map((v) => ({
      timestamp: new Date(v.date),
      energyWh: v.value,
    }));
  }

  // SolarEdge's public monitoring API has no dedicated fault/alarm endpoint —
  // fault info is only surfaced in the portal UI, not this API.
  async getAlerts() {
    return [];
  }
}

SolarEdgeAdapter.meta = {
  authType: "api_key",
  // 300 req/day/site cap; 15 min keeps well under that with room for manual syncs
  pollIntervalMinutes: 15,
  supportsRealtime: true,
  supportsAlerts: false,
};

module.exports = SolarEdgeAdapter;
