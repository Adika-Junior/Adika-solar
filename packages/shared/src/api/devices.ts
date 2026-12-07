import type { AxiosInstance } from "axios";
import type { ApiEnvelope, Device } from "../types";

export const createDevicesApi = (client: AxiosInstance) => ({
  list: () => client.get<ApiEnvelope<Device[]>>("/api/device").then((r) => r.data),

  add: (payload: { name: string; location?: string; capacity_kw?: number }) =>
    client.post<ApiEnvelope<Device>>("/api/device/add", payload).then((r) => r.data),
});
