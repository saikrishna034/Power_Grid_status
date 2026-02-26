"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users } from "lucide-react"
import type { Crew } from "@/lib/types"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface AssignCrewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  outageId: string | null
  crews: Crew[]
  onAssign: (crewId: string, outageId: string) => void
}

export function AssignCrewDialog({ open, onOpenChange, outageId, crews, onAssign }: AssignCrewDialogProps) {
  const availableCrews = crews.filter((c) => c.status === "available")

  const handleAssign = async (crewId: string) => {
    if (!outageId) return

    try {
      const res = await fetch("/api/crews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crewId, outageId }),
      })

      if (res.ok) {
        onAssign(crewId, outageId)
        toast.success("Crew assigned", {
          description: `Crew ${crewId} assigned to outage ${outageId}`,
        })
        onOpenChange(false)
      } else {
        const data = await res.json()
        toast.error("Assignment failed", { description: data.error })
      }
    } catch {
      toast.error("Assignment failed", { description: "Network error" })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">Assign Crew to {outageId}</DialogTitle>
          <DialogDescription>Select an available crew to dispatch</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          {availableCrews.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">No crews currently available</p>
          ) : (
            availableCrews.map((crew) => (
              <button
                key={crew.id}
                className="flex w-full items-center gap-3 rounded-lg border border-border/50 bg-muted/30 p-3 text-left transition-colors hover:bg-accent"
                onClick={() => handleAssign(crew.id)}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{crew.name}</p>
                  <p className="text-xs text-muted-foreground">{crew.members} members</p>
                </div>
                <Badge variant="outline" className="bg-chart-4/10 text-chart-4 border-chart-4/20 text-xs">
                  Available
                </Badge>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
