import type { AxiosInstance } from "axios";
import type { Alert } from "../types";

export const createAlertsApi = (client: AxiosInstance) => ({
  listActive: () => client.get<Alert[]>("/api/alerts").then((r) => r.data),

  resolve: (alertId: string) =>
    client.put<{ message: string; alert: Alert }>(`/api/alerts/${alertId}/resolve`).then((r) => r.data),
});
