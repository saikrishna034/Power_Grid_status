"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Phone, Users } from "lucide-react"
import type { Crew } from "@/lib/types"
import { cn } from "@/lib/utils"

interface CrewManagementProps {
  crews: Crew[]
}

const statusConfig = {
  available: { label: "Available", color: "bg-chart-4/10 text-chart-4 border-chart-4/20" },
  deployed: { label: "Deployed", color: "bg-primary/10 text-primary border-primary/20" },
  "on-break": { label: "On Break", color: "bg-chart-3/10 text-chart-3 border-chart-3/20" },
}

export function CrewManagement({ crews }: CrewManagementProps) {
  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground">Crew Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {crews.map((crew) => {
            const config = statusConfig[crew.status]
            return (
              <div
                key={crew.id}
                className="flex items-center gap-4 rounded-lg border border-border/50 bg-muted/30 p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{crew.name}</span>
                    <Badge variant="outline" className={cn("text-xs", config.color)}>
                      {config.label}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{crew.members} members</span>
                    {crew.currentAssignment && (
                      <>
                        <span>|</span>
                        <span className="text-primary">Assigned: {crew.currentAssignment}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="hidden items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  <span className="hidden sm:inline text-wrap">{crew.phone}</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
