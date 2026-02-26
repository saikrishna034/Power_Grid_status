"use client"

import { useState } from "react"
import useSWR from "swr"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { OutageReport } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function EmergencyBanner() {
  const { data: outages } = useSWR<OutageReport[]>("/api/outages", fetcher)
  const [dismissed, setDismissed] = useState(false)

  const criticalActive = outages?.filter(
    (o) => o.severity === "critical" && (o.status === "active" || o.status === "investigating")
  )

  if (dismissed || !criticalActive?.length) return null

  return (
    <div className="flex items-center gap-3 bg-destructive-foreground/10 px-4 py-2 text-destructive-foreground">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <p className="flex-1 text-sm font-medium">
        {criticalActive.length} critical outage{criticalActive.length > 1 ? "s" : ""} detected
        {" - "}
        {criticalActive.map((o) => o.area).join(", ")}
      </p>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-destructive-foreground hover:bg-destructive-foreground/20 hover:text-destructive-foreground"
        onClick={() => setDismissed(true)}
      >
        <X className="h-3 w-3" />
        <span className="sr-only">Dismiss emergency banner</span>
      </Button>
    </div>
  )
}
