import { NextResponse } from "next/server"
import { mockOutages, mockUtilityOutages } from "@/lib/mock-data"
import type { OutageReport } from "@/lib/types"
import { sendOutageEmail } from "@/lib/email"
import { validateOutageWithWeather } from "@/lib/weather"
import { validateOutageReport, getEstimatedRestorationTime } from "@/lib/outage-validator"

export async function GET() {
  return NextResponse.json(mockOutages)
}

export async function POST(request: Request) {
  const body = await request.json()

  await new Promise((r) => setTimeout(r, 2000))

  const matchingUtility = mockUtilityOutages.find((u) =>
    body.area?.toLowerCase().includes(u.area.split(" - ")[0].toLowerCase())
  )

  const isScheduled = !!matchingUtility

  // Get weather validation
  const weatherValidation = await validateOutageWithWeather(
    body.area || "Unknown",
    body.reportedBy || "anonymous"
  )

  // Get intelligent validation and reason
  const validationDetails = await validateOutageReport(
    body.area || "Unknown Area",
    body.landmark || "",
    body.reportedBy || "anonymous"
  )

  // Determine severity and status based on validation
  let severity: "critical" | "high" | "medium" | "low" = "medium"
  let status: "active" | "investigating" | "crew-dispatched" | "resolved" | "scheduled" = "investigating"
  let cause = "Under investigation"

  if (isScheduled) {
    severity = "low"
    status = "scheduled"
    cause = `Scheduled: ${matchingUtility.reason}`
  } else if (validationDetails.statusCode === "POWER_AVAILABLE") {
    severity = "low"
    status = "resolved"
    cause = validationDetails.reason
  } else if (validationDetails.statusCode === "WEATHER_RELATED") {
    severity = "high"
    status = "investigating"
    cause = validationDetails.reason
  } else if (validationDetails.statusCode === "TECHNICAL_FAULT") {
    severity = "high"
    status = "investigating"
    cause = validationDetails.reason
  }

  const eta = validationDetails.statusCode === "POWER_AVAILABLE" ? "N/A" : getEstimatedRestorationTime(validationDetails)

  const newOutage: OutageReport = {
    id: `OUT-${String(mockOutages.length + 1).padStart(3, "0")}`,
    area: body.area || "Unknown Area",
    landmark: body.landmark || "",
    description: body.description || "",
    status,
    cause,
    eta,
    severity,
    source: "customer-report",
    assignedCrew: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    type: isScheduled ? "scheduled" : "unexpected",
    reportedBy: body.reportedBy || "Priya Sharma",
    weatherValidation,
    emailSent: false,
    validationStatus: validationDetails.statusCode,
    validationReason: validationDetails.reason,
    validationSuggestion: validationDetails.suggestion,
    validationConfidence: validationDetails.confidence,
  }

  // Send email to admin with detailed validation
  const emailResult = await sendOutageEmail({
    area: newOutage.area,
    landmark: newOutage.landmark,
    description: newOutage.description,
    status: newOutage.status,
    weatherValidation: {
      isLikely: weatherValidation.isLikely,
      windSpeed: weatherValidation.weatherData.windSpeed,
      rainfall: weatherValidation.weatherData.rainfall,
      temperature: weatherValidation.weatherData.temperature,
      reason: weatherValidation.reason,
    },
    reportedBy: newOutage.reportedBy,
  })

  newOutage.emailSent = emailResult.success

  return NextResponse.json({
    outage: newOutage,
    isScheduled,
    matchedUtility: matchingUtility || null,
    validationDetails,
    message: (() => {
      if (isScheduled) return "This outage matches a scheduled maintenance by the utility provider."
      if (validationDetails.statusCode === "POWER_AVAILABLE") return "Power is currently available in your area. Please check your local connections."
      if (validationDetails.statusCode === "WEATHER_RELATED") return "Severe weather detected. Power outage likely weather-related. Teams are working safely."
      return "Technical fault detected. Our crews are being dispatched."
    })(),
  })
}
