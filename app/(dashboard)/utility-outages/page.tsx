"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { RefreshCw, Building2, Clock } from "lucide-react"
import type { UtilityOutage } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const typeColor = {
  maintenance: "bg-primary/10 text-primary border-primary/20",
  upgrade: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  "emergency-repair": "bg-destructive-foreground/10 text-destructive-foreground border-destructive-foreground/20",
}

const sourceColor = {
  APSPDCL: "bg-chart-1/10 text-chart-1 border-chart-1/20",
  APEPDCL: "bg-chart-2/10 text-chart-2 border-chart-2/20",
}

export default function UtilityOutagesPage() {
  const { data: outages, isLoading, mutate } = useSWR<UtilityOutage[]>("/api/utility-outages", fetcher)
  const [refreshing, setRefreshing] = useState(false)
  const [countdown, setCountdown] = useState(30)

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          mutate()
          return 30
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [mutate])

  const handleRefresh = async () => {
    setRefreshing(true)
    await mutate()
    setRefreshing(false)
    setCountdown(30)
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const now = new Date()
  const activeOutages = outages?.filter((o) => new Date(o.endTime) > now) || []
  const upcomingToday = activeOutages.filter((o) => {
    const start = new Date(o.startTime)
    return start.toDateString() === now.toDateString()
  })

  return (
    <>
      <Header title="Utility Outages" />
      <div className="space-y-6 p-4 lg:p-6">
        {upcomingToday.length > 0 && (
          <Card className="border-chart-3/30 bg-chart-3/5">
            <CardContent className="flex items-center gap-3 py-4">
              <Clock className="h-5 w-5 text-chart-3" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {upcomingToday.length} scheduled shutdown{upcomingToday.length > 1 ? "s" : ""} today
                </p>
                <p className="text-xs text-muted-foreground">
                  {upcomingToday.map((o) => o.area).join(", ")}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Building2 className="h-5 w-5 text-primary" />
                  Utility Scheduled Outages
                </CardTitle>
                <CardDescription className="mt-1">
                  Data from APSPDCL and APEPDCL scheduled maintenance records
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  Auto-refresh in {countdown}s
                </span>
                <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
                  <RefreshCw className={cn("mr-2 h-3 w-3", refreshing && "animate-spin")} />
                  Refresh
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : (
              <ScrollArea className="w-full">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="text-muted-foreground">Area</TableHead>
                      <TableHead className="text-muted-foreground">Start Time</TableHead>
                      <TableHead className="text-muted-foreground">End Time</TableHead>
                      <TableHead className="text-muted-foreground">Reason</TableHead>
                      <TableHead className="text-muted-foreground">Type</TableHead>
                      <TableHead className="text-muted-foreground">Source</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {outages?.map((outage) => (
                      <TableRow key={outage.id} className="border-border/50">
                        <TableCell className="font-medium text-foreground">{outage.area}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(outage.startTime)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(outage.endTime)}</TableCell>
                        <TableCell className="max-w-64 truncate text-sm text-muted-foreground">{outage.reason}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs", typeColor[outage.type])}>
                            {outage.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs", sourceColor[outage.source])}>
                            {outage.source}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
