import { NextResponse } from "next/server"
import { mockGridHealth } from "@/lib/mock-data"

export async function GET() {
  const jitter = (val: number, range: number) =>
    Math.round((val + (Math.random() - 0.5) * range) * 10) / 10

  const health = {
    ...mockGridHealth,
    voltage: jitter(mockGridHealth.voltage, 4),
    transformerTemp: jitter(mockGridHealth.transformerTemp, 6),
    loadPercentage: Math.min(100, Math.max(0, jitter(mockGridHealth.loadPercentage, 8))),
    lastUpdated: new Date().toISOString(),
  }

  if (health.loadPercentage > 85 || health.transformerTemp > 80) {
    health.status = "critical"
  } else if (health.loadPercentage > 70 || health.transformerTemp > 70) {
    health.status = "warning"
  } else {
    health.status = "healthy"
  }

  return NextResponse.json(health)
}
