import type { AxiosInstance } from "axios";
import { createAuthApi } from "./auth";
import { createUsersApi } from "./users";
import { createDevicesApi } from "./devices";
import { createIntegrationsApi } from "./integrations";
import { createAlertsApi } from "./alerts";
import { createMetricsApi } from "./metrics";
import { createSearchApi } from "./search";

export const createApi = (client: AxiosInstance) => ({
  auth: createAuthApi(client),
  users: createUsersApi(client),
  devices: createDevicesApi(client),
  integrations: createIntegrationsApi(client),
  alerts: createAlertsApi(client),
  metrics: createMetricsApi(client),
  search: createSearchApi(client),
});

export type Api = ReturnType<typeof createApi>;
