"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, AlertTriangle, CheckCircle2 } from "lucide-react"
import type { OutageReport } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const statusConfig = {
  active: { label: "Active", color: "bg-destructive-foreground/10 text-destructive-foreground border-destructive-foreground/20", icon: AlertTriangle },
  investigating: { label: "Investigating", color: "bg-chart-3/10 text-chart-3 border-chart-3/20", icon: AlertTriangle },
  "crew-dispatched": { label: "Crew Dispatched", color: "bg-primary/10 text-primary border-primary/20", icon: Clock },
  resolved: { label: "Resolved", color: "bg-chart-4/10 text-chart-4 border-chart-4/20", icon: CheckCircle2 },
  scheduled: { label: "Scheduled", color: "bg-muted text-muted-foreground border-border", icon: Clock },
}

export function OutageStatusCard() {
  const { data: outages } = useSWR<OutageReport[]>("/api/outages", fetcher)

  const activeOutages = outages?.filter(
    (o) => o.status !== "resolved"
  ).slice(0, 3)

  if (!activeOutages?.length) {
    return (
      <Card className="border-border/50">
        <CardContent className="flex flex-col items-center gap-2 py-8">
          <CheckCircle2 className="h-8 w-8 text-chart-4" />
          <p className="text-sm font-medium text-foreground">No Active Outages</p>
          <p className="text-xs text-muted-foreground">All systems operating normally in your area</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <AlertTriangle className="h-5 w-5 text-chart-3" />
          Current Outage Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeOutages.map((outage) => {
          const config = statusConfig[outage.status]
          const Icon = config.icon
          return (
            <div key={outage.id} className="rounded-lg border border-border/50 bg-muted/30 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className={cn("h-4 w-4 shrink-0", config.color.split(" ")[1])} />
                  <span className="text-sm font-medium text-foreground">{outage.area}</span>
                </div>
                <Badge variant="outline" className={cn("text-xs", config.color)}>
                  {config.label}
                </Badge>
              </div>
              <div className="mt-2 space-y-1 pl-6 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{outage.landmark}</span>
                </div>
                <p><span className="font-medium text-foreground">Cause:</span> {outage.cause}</p>
                <p><span className="font-medium text-foreground">ETA:</span> {outage.eta}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={cn(
                    "text-[10px]",
                    outage.type === "scheduled"
                      ? "bg-muted text-muted-foreground border-border"
                      : "bg-chart-5/10 text-chart-5 border-chart-5/20"
                  )}>
                    {outage.type}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground/60">
                    Updated: {new Date(outage.updatedAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
