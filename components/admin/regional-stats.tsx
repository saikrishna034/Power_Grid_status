"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getTop5DeficitRegions, getTotalStats } from "@/lib/csv-data"

export function RegionalStatsComponent() {
  const top5 = getTop5DeficitRegions()
  const totalStats = getTotalStats()

  // Prepare data for charts
  const chartData = top5.map((region) => ({
    name: region.state.split(" ")[0], // Shorten names for readability
    Requirement: region.energyRequirement,
    Availability: region.energyAvailability,
    Deficit: region.deficit,
  }))

  const deficitPercentageData = top5.map((region) => ({
    name: region.state.split(" ")[0],
    Deficit: region.deficitPercentage.toFixed(2),
  }))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Total Stats Card */}
        <Card>
          <CardHeader>
            <CardTitle>All India Power Statistics (Nov-23)</CardTitle>
            <CardDescription>Total energy requirement vs availability</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Requirement:</span>
                <span className="text-lg font-bold text-blue-600">{totalStats.energyRequirement.toLocaleString()} MU</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Availability:</span>
                <span className="text-lg font-bold text-green-600">{totalStats.energyAvailability.toLocaleString()} MU</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Deficit:</span>
                <span className="text-lg font-bold text-red-600">{totalStats.deficit.toLocaleString()} MU</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Deficit %:</span>
                <span className="text-lg font-bold text-orange-600">{totalStats.deficitPercentage.toFixed(2)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Critical Regions Card */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Critical Regions</CardTitle>
            <CardDescription>Highest energy deficit by absolute MU</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {top5.map((region, index) => (
                <div key={region.state} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium text-sm">{index + 1}. {region.state}</div>
                    <div className="text-xs text-gray-600">Deficit: {region.deficit} MU ({region.deficitPercentage.toFixed(1)}%)</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold">Req: {region.energyRequirement} MU</div>
                    <div className="text-xs text-green-600">Avl: {region.energyAvailability} MU</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Energy Comparison Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Energy Requirement vs Availability</CardTitle>
          <CardDescription>Top 5 regions with highest energy deficit</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Requirement" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Availability" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Deficit Percentage Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Energy Deficit Percentage</CardTitle>
          <CardDescription>Percentage of unmet energy requirement</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={deficitPercentageData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: "Deficit %", angle: -90, position: "insideLeft" }} />
              <Tooltip formatter={(value) => `${value}%`} />
              <Line
                type="monotone"
                dataKey="Deficit"
                stroke="#ef4444"
                dot={{ fill: "#ef4444", r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">Admin Only Information</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-amber-800">
          <p>This data is confidential and only visible to administrators. It contains regional power statistics for November 2023, showing energy requirements versus availability across all major regions and states in India. This information is used for strategic planning and outage analysis.</p>
        </CardContent>
      </Card>
    </div>
  )
}
