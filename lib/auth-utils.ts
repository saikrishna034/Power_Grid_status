import type { User } from "./types"

export function isAdmin(user: User | null): boolean {
  return user?.role === "admin"
}

export function isCustomer(user: User | null): boolean {
  return user?.role === "customer"
}

export function getVisibleOutageInfo(
  user: User | null,
  outageData: any
) {
  // Customers only see basic information
  if (isCustomer(user)) {
    return {
      area: outageData.area,
      status: outageData.status,
      cause: outageData.cause,
      eta: outageData.eta,
      severity: outageData.severity,
      createdAt: outageData.createdAt,
    }
  }

  // Admins see everything including validation data
  return outageData
}
