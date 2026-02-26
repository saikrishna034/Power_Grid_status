"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Calendar, Users, Activity } from "lucide-react"
import type { OutageReport, Crew, GridHealth } from "@/lib/types"

interface MetricCardsProps {
  outages: OutageReport[]
  crews: Crew[]
  gridHealth: GridHealth | undefined
}

export function MetricCards({ outages, crews, gridHealth }: MetricCardsProps) {
  const activeOutages = outages.filter(
    (o) => o.status === "active" || o.status === "investigating" || o.status === "crew-dispatched"
  ).length

  const scheduledShutdowns = outages.filter((o) => o.type === "scheduled").length
  const deployedCrews = crews.filter((c) => c.status === "deployed").length

  const stabilityScore = gridHealth
    ? Math.round(100 - gridHealth.loadPercentage * 0.4 - (gridHealth.transformerTemp - 60) * 0.3)
    : 0

  const metrics = [
    {
      title: "Active Outages",
      value: activeOutages,
      icon: AlertTriangle,
      iconColor: "text-destructive-foreground",
      bgColor: "bg-destructive-foreground/10",
      description: `${outages.filter((o) => o.severity === "critical").length} critical`,
    },
    {
      title: "Scheduled Shutdowns",
      value: scheduledShutdowns,
      icon: Calendar,
      iconColor: "text-chart-3",
      bgColor: "bg-chart-3/10",
      description: "From utility data",
    },
    {
      title: "Crews Deployed",
      value: `${deployedCrews}/${crews.length}`,
      icon: Users,
      iconColor: "text-primary",
      bgColor: "bg-primary/10",
      description: `${crews.filter((c) => c.status === "available").length} available`,
    },
    {
      title: "Grid Stability",
      value: `${stabilityScore}%`,
      icon: Activity,
      iconColor: stabilityScore > 70 ? "text-chart-4" : stabilityScore > 50 ? "text-chart-3" : "text-destructive-foreground",
      bgColor: stabilityScore > 70 ? "bg-chart-4/10" : stabilityScore > 50 ? "bg-chart-3/10" : "bg-destructive-foreground/10",
      description: gridHealth?.status === "healthy" ? "Nominal" : gridHealth?.status === "warning" ? "Elevated load" : "Critical",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.title} className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
            <div className={`rounded-lg p-2 ${metric.bgColor}`}>
              <metric.icon className={`h-4 w-4 ${metric.iconColor}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metric.value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{metric.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
