import { useEffect, useState } from "react";
import type { Alert } from "@adika-solar/shared";
import { api } from "../api/client";

export function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.alerts
      .listActive()
      .then(setAlerts)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleResolve = async (id: string) => {
    await api.alerts.resolve(id);
    load();
  };

  if (loading) return <p>Loading…</p>;

  return (
    <div>
      <h1>Active alerts</h1>
      {alerts.length === 0 ? (
        <p>No active alerts.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Severity</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((a) => (
              <tr key={a._id}>
                <td>{a.alert_type}</td>
                <td>{a.severity}</td>
                <td>{new Date(a.created_at).toLocaleString()}</td>
                <td>
                  <button onClick={() => handleResolve(a._id)}>Resolve</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
