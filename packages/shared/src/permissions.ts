import type { Role, User, Device } from "./types";

export const isAdmin = (user: Pick<User, "role"> | null | undefined): boolean =>
  user?.role === "admin";

export const isManagerOrAdmin = (user: Pick<User, "role"> | null | undefined): boolean =>
  user?.role === "admin" || user?.role === "manager";

export const canManageUsers = (user: Pick<User, "role"> | null | undefined): boolean =>
  isManagerOrAdmin(user);

export const canEditDevice = (
  user: Pick<User, "id" | "role"> | null | undefined,
  device: Pick<Device, "user_id"> | null | undefined
): boolean => {
  if (!user || !device) return false;
  if (isManagerOrAdmin(user)) return true;
  return device.user_id === user.id;
};

export const roleLabel: Record<Role, string> = {
  admin: "Administrator",
  manager: "Manager",
  technician: "Technician",
  client: "Client",
};
