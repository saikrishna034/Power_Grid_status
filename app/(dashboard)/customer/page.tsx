"use client"

import { Header } from "@/components/header"
import { ReportOutageForm } from "@/components/customer/report-outage-form"
import { OutageStatusCard } from "@/components/customer/outage-status-card"
import { GridHealthDisplay } from "@/components/customer/grid-health-display"
import { ComplaintsHistory } from "@/components/customer/complaints-history"

export default function CustomerPage() {
  return (
    <>
      <Header title="Customer Portal" />
      <div className="space-y-6 p-4 lg:p-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <ReportOutageForm />
          <div className="space-y-6">
            <OutageStatusCard />
            <GridHealthDisplay />
          </div>
        </div>
        <ComplaintsHistory />
      </div>
    </>
  )
}
