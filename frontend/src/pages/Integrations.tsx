import { useEffect, useState, type FormEvent } from "react";
import type { Integration, Vendor } from "@adika-solar/shared";
import { api } from "../api/client";

const VENDOR_LABELS: Record<Vendor, string> = {
  solaredge: "SolarEdge",
  enphase: "Enphase",
  huawei_fusionsolar: "Huawei FusionSolar",
  growatt: "Growatt",
  sma: "SMA",
  fronius: "Fronius",
};

export function Integrations() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [supportedVendors, setSupportedVendors] = useState<Vendor[]>([]);
  const [liveVendors, setLiveVendors] = useState<Vendor[]>([]);
  const [vendor, setVendor] = useState<Vendor>("solaredge");
  const [apiKey, setApiKey] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.integrations
      .list()
      .then((res) => {
        setIntegrations(res.data ?? []);
        setSupportedVendors(res.supportedVendors);
        setLiveVendors(res.liveVendors);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleLink = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await api.integrations.link({
        vendor,
        authType: "api_key",
        credentials: { apiKey },
      });
      setMessage(res.message ?? null);
      setApiKey("");
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not link integration";
      setMessage(msg);
    }
  };

  const handleUnlink = async (id: string) => {
    await api.integrations.unlink(id);
    load();
  };

  const handleSync = async (id: string) => {
    setMessage(null);
    try {
      await api.integrations.syncNow(id);
      setMessage("Sync complete");
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Sync failed";
      setMessage(msg);
    }
  };

  return (
    <div>
      <h1>Integrations</h1>
      <p>
        Link your inverter/monitoring vendor account so live production data flows into your
        dashboard.
      </p>

      <form className="inline-form" onSubmit={handleLink}>
        <select value={vendor} onChange={(e) => setVendor(e.target.value as Vendor)}>
          {supportedVendors.map((v) => (
            <option key={v} value={v}>
              {VENDOR_LABELS[v]} {liveVendors.includes(v) ? "" : "(not yet syncing)"}
            </option>
          ))}
        </select>
        <input
          placeholder="API key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          required
        />
        <button type="submit">Link</button>
      </form>
      {message && <p className="form-note">{message}</p>}

      {loading ? (
        <p>Loading…</p>
      ) : integrations.length === 0 ? (
        <p>No integrations linked yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Status</th>
              <th>Last synced</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {integrations.map((i) => (
              <tr key={i._id}>
                <td>{VENDOR_LABELS[i.vendor]}</td>
                <td>{i.status}{i.last_error ? ` — ${i.last_error}` : ""}</td>
                <td>{i.last_synced_at ? new Date(i.last_synced_at).toLocaleString() : "never"}</td>
                <td>
                  {liveVendors.includes(i.vendor) && (
                    <button onClick={() => handleSync(i._id)}>Sync now</button>
                  )}
                  <button onClick={() => handleUnlink(i._id)}>Unlink</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
