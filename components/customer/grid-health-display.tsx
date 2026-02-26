"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Activity, Thermometer, Gauge, Zap } from "lucide-react"
import type { GridHealth } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const statusColor = {
  healthy: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  warning: "bg-chart-3/10 text-chart-3 border-chart-3/20",
  critical: "bg-destructive-foreground/10 text-destructive-foreground border-destructive-foreground/20",
}

export function GridHealthDisplay() {
  const { data: health } = useSWR<GridHealth>("/api/grid-health", fetcher, {
    refreshInterval: 10000,
  })

  if (!health) return null

  const indicators = [
    {
      label: "Voltage",
      value: health.voltage,
      unit: "V",
      max: 250,
      icon: Zap,
      progress: (health.voltage / 250) * 100,
      color: health.voltage > 210 && health.voltage < 240 ? "text-chart-4" : "text-chart-3",
    },
    {
      label: "Transformer Temp",
      value: health.transformerTemp,
      unit: "C",
      max: 100,
      icon: Thermometer,
      progress: health.transformerTemp,
      color: health.transformerTemp < 70 ? "text-chart-4" : health.transformerTemp < 80 ? "text-chart-3" : "text-destructive-foreground",
    },
    {
      label: "Load",
      value: health.loadPercentage,
      unit: "%",
      max: 100,
      icon: Gauge,
      progress: health.loadPercentage,
      color: health.loadPercentage < 70 ? "text-chart-4" : health.loadPercentage < 85 ? "text-chart-3" : "text-destructive-foreground",
    },
  ]

  return (
    <Card className="border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Activity className="h-5 w-5 text-primary" />
            Live Grid Health
          </CardTitle>
          <Badge variant="outline" className={cn("text-xs", statusColor[health.status])}>
            {health.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {indicators.map((ind) => (
          <div key={ind.label} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ind.icon className={cn("h-4 w-4", ind.color)} />
                <span className="text-sm text-muted-foreground">{ind.label}</span>
              </div>
              <span className={cn("text-sm font-semibold", ind.color)}>
                {ind.value}{ind.unit}
              </span>
            </div>
            <Progress value={ind.progress} className="h-2" />
          </div>
        ))}
        <p className="text-[10px] text-muted-foreground">
          Last updated: {new Date(health.lastUpdated).toLocaleTimeString()} (auto-refreshing every 10s)
        </p>
      </CardContent>
    </Card>
  )
}
