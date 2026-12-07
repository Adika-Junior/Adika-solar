import { useEffect, useState } from "react";
import { formatPercent, formatWatts, type DashboardMetrics } from "@adika-solar/shared";
import { api } from "../api/client";

export function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.metrics
      .getDashboard()
      .then((res) => setMetrics(res.data ?? null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading dashboard…</p>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stat-grid">
        <div className="stat-tile">
          <span className="stat-label">Current output</span>
          <span className="stat-value">{formatWatts(metrics?.current_output)}</span>
        </div>
        <div className="stat-tile">
          <span className="stat-label">Peak output</span>
          <span className="stat-value">{formatWatts(metrics?.peak_output)}</span>
        </div>
        <div className="stat-tile">
          <span className="stat-label">System efficiency</span>
          <span className="stat-value">{formatPercent(metrics?.system_efficiency)}</span>
        </div>
        <div className="stat-tile">
          <span className="stat-label">Temperature</span>
          <span className="stat-value">{metrics?.temperature ?? "—"}°C</span>
        </div>
      </div>
    </div>
  );
}
