import type { AxiosInstance } from "axios";
import type { ApiEnvelope, DashboardMetrics } from "../types";

export const createMetricsApi = (client: AxiosInstance) => ({
  getDashboard: () =>
    client.get<ApiEnvelope<DashboardMetrics>>("/api/metrics/dashboard").then((r) => r.data),

  getHistorical: (params?: { from?: string; to?: string; limit?: number }) =>
    client
      .get<ApiEnvelope<DashboardMetrics[]>>("/api/metrics/historical", { params })
      .then((r) => r.data),
});
