import type { AxiosInstance } from "axios";
import type { Device, Alert } from "../types";

export interface SearchResults {
  success: boolean;
  devices?: Device[];
  alerts?: Alert[];
}

export const createSearchApi = (client: AxiosInstance) => ({
  search: (q: string, type?: "device" | "alert") =>
    client.get<SearchResults>("/api/search", { params: { q, type } }).then((r) => r.data),
});
