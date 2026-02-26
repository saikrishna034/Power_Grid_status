"use client"

import useSWR from "swr"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"
import type { AnalyticsData } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const lineChartConfig = {
  count: { label: "Outages", color: "var(--color-chart-1)" },
}

const causeChartConfig = {
  Transformer: { label: "Transformer", color: "var(--color-chart-1)" },
  "Cable Fault": { label: "Cable Fault", color: "var(--color-chart-2)" },
  Weather: { label: "Weather", color: "var(--color-chart-3)" },
  Overload: { label: "Overload", color: "var(--color-chart-4)" },
  Scheduled: { label: "Scheduled", color: "var(--color-chart-5)" },
}

const restorationChartConfig = {
  avgMinutes: { label: "Avg Minutes", color: "var(--color-chart-1)" },
}

const loadRiskChartConfig = {
  load: { label: "Load %", color: "var(--color-chart-1)" },
  risk: { label: "Failure Risk %", color: "var(--color-chart-5)" },
}

export default function AnalyticsPage() {
  const { data: analytics, isLoading } = useSWR<AnalyticsData>("/api/analytics", fetcher)

  return (
    <>
      <Header title="Analytics & Charts" />
      <div className="space-y-6 p-4 lg:p-6">
        {isLoading ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : analytics ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Outages Per Day - Line Chart */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Outages Per Day</CardTitle>
                <CardDescription>Daily outage count over the past week</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={lineChartConfig} className="h-64 w-full">
                  <LineChart data={analytics.outagesPerDay}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="var(--color-chart-1)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "var(--color-chart-1)" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Cause Distribution - Pie Chart */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Cause Distribution</CardTitle>
                <CardDescription>Breakdown of outage causes</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={causeChartConfig} className="mx-auto h-64 w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="cause" />} />
                    <Pie
                      data={analytics.causeDistribution}
                      dataKey="count"
                      nameKey="cause"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {analytics.causeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  {analytics.causeDistribution.map((entry) => (
                    <div key={entry.cause} className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: entry.fill }} />
                      <span className="text-xs text-muted-foreground">{entry.cause} ({entry.count})</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Restoration Time - Bar Chart */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Avg. Restoration Time</CardTitle>
                <CardDescription>Average time to restore power by area (minutes)</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={restorationChartConfig} className="h-64 w-full">
                  <BarChart data={analytics.restorationTime}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="area" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="avgMinutes" radius={[4, 4, 0, 0]}>
                      {analytics.restorationTime.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Load vs Failure Risk - Dual Line Chart */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Load vs Failure Risk</CardTitle>
                <CardDescription>Hourly correlation between grid load and failure probability</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={loadRiskChartConfig} className="h-64 w-full">
                  <LineChart data={analytics.loadVsFailureRisk}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="hour" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="load"
                      stroke="var(--color-chart-1)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "var(--color-chart-1)" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="risk"
                      stroke="var(--color-chart-5)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ r: 3, fill: "var(--color-chart-5)" }}
                    />
                  </LineChart>
                </ChartContainer>
                <div className="mt-2 flex justify-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="h-0.5 w-4 bg-chart-1" />
                    <span className="text-xs text-muted-foreground">Load %</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-0.5 w-4 border-t-2 border-dashed border-chart-5" />
                    <span className="text-xs text-muted-foreground">Failure Risk %</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </>
  )
}
