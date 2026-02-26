"use client"

import useSWR from "swr"
import { Activity } from "lucide-react"
import type { GridHealth } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const statusConfig = {
  healthy: { label: "All Systems Nominal", color: "bg-chart-4 text-background" },
  warning: { label: "Elevated Load Detected", color: "bg-chart-3 text-background" },
  critical: { label: "Critical Alert Active", color: "bg-destructive-foreground text-background" },
}

export function SystemHealthBar() {
  const { data: health } = useSWR<GridHealth>("/api/grid-health", fetcher, {
    refreshInterval: 10000,
  })

  if (!health) return null

  const config = statusConfig[health.status]

  return (
    <div className={cn("flex items-center gap-2 px-4 py-1.5 text-xs font-medium", config.color)}>
      <Activity className="h-3 w-3" />
      <span>{config.label}</span>
      <span className="text-current/70">|</span>
      <span className="text-current/70">
        Voltage: {health.voltage}V | Load: {health.loadPercentage}% | Temp: {health.transformerTemp}C
      </span>
    </div>
  )
}
