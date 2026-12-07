import type { AxiosInstance } from "axios";
import type { ApiEnvelope, Integration, Vendor } from "../types";

export interface IntegrationsListResponse extends ApiEnvelope<Integration[]> {
  supportedVendors: Vendor[];
  liveVendors: Vendor[];
}

export const createIntegrationsApi = (client: AxiosInstance) => ({
  list: () => client.get<IntegrationsListResponse>("/api/integrations").then((r) => r.data),

  link: (payload: {
    vendor: Vendor;
    authType: "api_key" | "oauth";
    credentials: Record<string, string>;
    externalSiteId?: string;
  }) => client.post<ApiEnvelope<Integration>>("/api/integrations", payload).then((r) => r.data),

  unlink: (id: string) =>
    client.delete<ApiEnvelope<never>>(`/api/integrations/${id}`).then((r) => r.data),

  syncNow: (id: string) =>
    client.post<ApiEnvelope<unknown>>(`/api/integrations/${id}/sync`).then((r) => r.data),
});
