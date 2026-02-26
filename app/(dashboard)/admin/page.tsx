"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { useAuth } from "@/lib/auth-context"

import { Header } from "@/components/header"
import { MetricCards } from "@/components/admin/metric-cards"
import { OutageTable } from "@/components/admin/outage-table"
import { CrewManagement } from "@/components/admin/crew-management"
import { AssignCrewDialog } from "@/components/admin/assign-crew-dialog"
import { RegionalStatsComponent } from "@/components/admin/regional-stats"
import { Skeleton } from "@/components/ui/skeleton"

import type { OutageReport, Crew, GridHealth } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function AdminPage() {
  const { user } = useAuth()
  const router = useRouter()

  // 🔒 Protect admin route
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/customer")
    }
  }, [user, router])

  // Prevent rendering for unauthorized users
  if (!user || user.role !== "admin") return null

  const { data: outages, isLoading: outagesLoading } = useSWR<OutageReport[]>("/api/outages", fetcher)
  const { data: crews, isLoading: crewsLoading } = useSWR<Crew[]>("/api/crews", fetcher)
  const { data: gridHealth } = useSWR<GridHealth>("/api/grid-health", fetcher, {
    refreshInterval: 10000,
  })

  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [selectedOutageId, setSelectedOutageId] = useState<string | null>(null)

  const handleAssignCrew = (outageId: string) => {
    setSelectedOutageId(outageId)
    setAssignDialogOpen(true)
  }

  const handleAssigned = () => {
    // future: mutate SWR cache
  }

  const isLoading = outagesLoading || crewsLoading

  return (
    <>
      <Header title="Admin Dashboard" />

      <div className="space-y-6 p-4 lg:p-6">
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-96 rounded-xl" />
          </div>
        ) : (
          <>
            <MetricCards
              outages={outages || []}
              crews={crews || []}
              gridHealth={gridHealth}
            />

            <div className="grid gap-6 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <OutageTable outages={outages || []} onAssignCrew={handleAssignCrew} />
              </div>
              <div>
                <CrewManagement crews={crews || []} />
              </div>
            </div>

            {/* Regional Statistics */}
            <div className="border-t pt-6">
              <RegionalStatsComponent />
            </div>
          </>
        )}
      </div>

      <AssignCrewDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        outageId={selectedOutageId}
        crews={crews || []}
        onAssign={handleAssigned}
      />
    </>
  )
}