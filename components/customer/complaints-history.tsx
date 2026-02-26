"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { FileText } from "lucide-react"
import type { Complaint } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const statusColor = {
  resolved: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  pending: "bg-chart-3/10 text-chart-3 border-chart-3/20",
  "in-progress": "bg-primary/10 text-primary border-primary/20",
}

export function ComplaintsHistory() {
  const { data: complaints } = useSWR<Complaint[]>("/api/complaints", fetcher)

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <FileText className="h-5 w-5 text-primary" />
          Past Complaints
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="w-full">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">ID</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Description</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Resolution</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {complaints?.map((complaint) => (
                <TableRow key={complaint.id} className="border-border/50">
                  <TableCell className="font-mono text-xs text-foreground">{complaint.id}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{complaint.date}</TableCell>
                  <TableCell className="max-w-64 truncate text-sm text-muted-foreground">
                    {complaint.description}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-xs", statusColor[complaint.status])}>
                      {complaint.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{complaint.resolutionTime}</TableCell>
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
