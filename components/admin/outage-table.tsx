"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import type { OutageReport } from "@/lib/types"
import { cn } from "@/lib/utils"

interface OutageTableProps {
  outages: OutageReport[]
  onAssignCrew: (outageId: string) => void
}

const severityColor = {
  critical: "bg-destructive-foreground/10 text-destructive-foreground border-destructive-foreground/20",
  high: "bg-chart-5/10 text-chart-5 border-chart-5/20",
  medium: "bg-chart-3/10 text-chart-3 border-chart-3/20",
  low: "bg-chart-4/10 text-chart-4 border-chart-4/20",
}

const statusColor = {
  active: "bg-destructive-foreground/10 text-destructive-foreground border-destructive-foreground/20",
  investigating: "bg-chart-3/10 text-chart-3 border-chart-3/20",
  "crew-dispatched": "bg-primary/10 text-primary border-primary/20",
  resolved: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  scheduled: "bg-muted text-muted-foreground border-border",
}

export function OutageTable({ outages, onAssignCrew }: OutageTableProps) {
  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground">Outage Reports</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="w-full">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">ID</TableHead>
                <TableHead className="text-muted-foreground">Area</TableHead>
                <TableHead className="text-muted-foreground">Cause</TableHead>
                <TableHead className="text-muted-foreground">Severity</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">ETA</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground">Weather Valid.</TableHead>
                <TableHead className="text-muted-foreground">Crew</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {outages.map((outage) => (
                <TableRow key={outage.id} className="border-border/50">
                  <TableCell className="font-mono text-xs text-foreground">{outage.id}</TableCell>
                  <TableCell className="font-medium text-foreground">{outage.area}</TableCell>
                  <TableCell className="max-w-48 truncate text-sm text-muted-foreground">{outage.cause}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-xs", severityColor[outage.severity])}>
                      {outage.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-xs", statusColor[outage.status])}>
                      {outage.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{outage.eta}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(
                      "text-xs",
                      outage.type === "scheduled"
                        ? "bg-muted text-muted-foreground border-border"
                        : "bg-chart-5/10 text-chart-5 border-chart-5/20"
                    )}>
                      {outage.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {outage.weatherValidation ? (
                      <Badge variant="outline" className={cn(
                        "text-xs cursor-help",
                        outage.weatherValidation.isLikely
                          ? "bg-green-100/50 text-green-700 border-green-300"
                          : "bg-red-100/50 text-red-700 border-red-300"
                      )}
                      title={outage.weatherValidation.reason}>
                        {outage.weatherValidation.isLikely ? "✓ Real" : "⚠ Suspect"}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">--</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {outage.assignedCrew ? (
                      <span className="text-xs text-primary">{outage.assignedCrew}</span>
                    ) : outage.status !== "resolved" && outage.status !== "scheduled" ? (
                      <button
                        className="text-xs font-medium text-primary hover:underline"
                        onClick={() => onAssignCrew(outage.id)}
                      >
                        Assign
                      </button>
                    ) : (
                      <span className="text-xs text-muted-foreground">--</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
