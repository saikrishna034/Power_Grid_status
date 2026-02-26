// Grid Status and Outage Tracking System
// Simulates real-time grid operational status by area

import { mockOutages } from "./mock-data"

export interface GridAreaStatus {
  area: string
  hasPower: boolean
  lastOutageId?: string
  lastStatusCheck: string
  activeFaults: string[]
}

// Simulate grid areas with their current power status
// In a real system, this would connect to actual grid monitoring systems
export const gridStatusMap: Map<string, GridAreaStatus> = new Map([
  [
    "Vijayawada Central",
    {
      area: "Vijayawada Central",
      hasPower: false, // OUT-001 is active here
      lastOutageId: "OUT-001",
      lastStatusCheck: new Date().toISOString(),
      activeFaults: ["Transformer overload", "High load demand"],
    },
  ],
  [
    "Guntur South",
    {
      area: "Guntur South",
      hasPower: true, // Has minor voltage issues but power is on
      lastOutageId: "OUT-002",
      lastStatusCheck: new Date().toISOString(),
      activeFaults: ["Voltage irregularity"],
    },
  ],
  [
    "Tenali East",
    {
      area: "Tenali East",
      hasPower: false, // Scheduled maintenance
      lastOutageId: "OUT-003",
      lastStatusCheck: new Date().toISOString(),
      activeFaults: ["Planned substation upgrade"],
    },
  ],
  [
    "Mangalagiri West",
    {
      area: "Mangalagiri West",
      hasPower: false,
      lastOutageId: "OUT-004",
      lastStatusCheck: new Date().toISOString(),
      activeFaults: ["Cable fault underground"],
    },
  ],
  [
    "Amaravati Zone-3",
    {
      area: "Amaravati Zone-3",
      hasPower: false,
      lastOutageId: "OUT-005",
      lastStatusCheck: new Date().toISOString(),
      activeFaults: ["Distribution network failure"],
    },
  ],
  [
    "Palnadu District",
    {
      area: "Palnadu District",
      hasPower: true,
      lastStatusCheck: new Date().toISOString(),
      activeFaults: [],
    },
  ],
  [
    "Krishna District",
    {
      area: "Krishna District",
      hasPower: true,
      lastStatusCheck: new Date().toISOString(),
      activeFaults: [],
    },
  ],
])

/**
 * Check if an area currently has power
 */
export function isGridPowerOn(area: string): boolean {
  const status = gridStatusMap.get(area)
  return status?.hasPower ?? true // Default to power available if area not found
}

/**
 * Get current grid status for an area
 */
export function getGridStatus(area: string): GridAreaStatus {
  const status = gridStatusMap.get(area)
  if (!status) {
    return {
      area,
      hasPower: true,
      lastStatusCheck: new Date().toISOString(),
      activeFaults: [],
    }
  }
  return status
}

/**
 * Check if an outage already exists for an area
 */
export function findExistingOutage(area: string) {
  const activeOutages = mockOutages.filter(
    (o) =>
      o.area.toLowerCase() === area.toLowerCase() &&
      (o.status === "active" || o.status === "investigating" || o.status === "crew-dispatched")
  )
  return activeOutages.length > 0 ? activeOutages[0] : null
}

/**
 * Get active outages for an area
 */
export function getActiveOutages(area: string) {
  return mockOutages.filter(
    (o) =>
      o.area.toLowerCase() === area.toLowerCase() &&
      (o.status === "active" || o.status === "investigating" || o.status === "crew-dispatched")
  )
}

/**
 * Simulate updating grid status (in real system, would be from monitoring)
 */
export function updateGridStatus(area: string, hasPower: boolean, faults: string[] = []) {
  const current = gridStatusMap.get(area) || {
    area,
    hasPower: true,
    lastStatusCheck: new Date().toISOString(),
    activeFaults: [],
  }

  gridStatusMap.set(area, {
    ...current,
    hasPower,
    activeFaults: faults,
    lastStatusCheck: new Date().toISOString(),
  })
}
