export type Role = "admin" | "manager" | "technician" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  // Present on admin user-listing responses; absent from the trimmed
  // auth login/signup response.
  is_active?: boolean;
  last_login?: string;
  created_at?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  success: boolean;
  message?: string;
  user: User;
}

export type Vendor =
  | "solaredge"
  | "enphase"
  | "huawei_fusionsolar"
  | "growatt"
  | "sma"
  | "fronius";

export type IntegrationStatus = "active" | "error" | "revoked";

export interface Integration {
  _id: string;
  user_id: string;
  vendor: Vendor;
  auth_type: "api_key" | "oauth";
  external_site_id?: string;
  status: IntegrationStatus;
  last_synced_at?: string;
  last_error?: string;
  createdAt: string;
  updatedAt: string;
}

export type DeviceStatus = "active" | "inactive" | "error";

export interface Device {
  _id: string;
  user_id: string;
  integration_id?: string;
  vendor_device_id?: string;
  name: string;
  location?: string;
  capacity_kw?: number;
  status: DeviceStatus;
  createdAt: string;
  updatedAt: string;
}

export type AlertSeverity = "info" | "warning" | "critical";
export type AlertStatus = "active" | "resolved";

export interface Alert {
  _id: string;
  user_id: string;
  device_id: string;
  alert_type: string;
  severity: AlertSeverity;
  status: AlertStatus;
  created_at: string;
  resolved_at?: string;
}

export interface DashboardMetrics {
  current_output: number;
  peak_output: number;
  system_efficiency: number;
  temperature: number;
  energy_saved: number;
  hourly_output: { time: string; output: number; efficiency: number }[];
  daily_production: { day: string; value: number }[];
  energy_distribution: { name: string; value: number }[];
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}
