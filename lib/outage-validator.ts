import type { WeatherContext, OutageReport } from "./types"
import { getWeatherForArea } from "./weather"
import { mockUtilityOutages } from "./mock-data"
import { isGridPowerOn, findExistingOutage } from "./grid-status"

export interface OutageValidationDetails {
  isValid: boolean
  statusCode: "REAL_OUTAGE" | "WEATHER_RELATED" | "TECHNICAL_FAULT" | "POWER_AVAILABLE" | "SCHEDULED_MAINTENANCE"
  reason: string
  suggestion: string
  weatherData?: WeatherContext
  confidence: number
  actionableInsight: string
}

// Weather severity thresholds
const SEVERE_WIND_THRESHOLD = 50 // km/h
const HEAVY_RAIN_THRESHOLD = 25 // mm
const WEATHER_CODE_SEVERE = [80, 81, 82, 85, 86, 95, 96, 99] // Severe weather codes

const TECHNICAL_REASONS = [
  "Transformer overload and circuit breaker tripped",
  "Underground cable malfunction in distribution network",
  "Substation equipment failure - awaiting repair crew",
  "Power factor correction capacitor bank failure",
  "Distribution transformer oil leakage",
  "High impedance fault in network",
  "Pole-mounted transformer overheating",
  "Voltage regulator malfunction",
  "Load shedding due to regional demand imbalance",
  "Cable insulation breakdown in network segment",
]

const WEATHER_WIND_REASONS = [
  "High winds causing tree falls on power lines",
  "Severe wind damage to electrical poles and structures",
  "Wind knocked down transmission tower section",
  "Uprooted tree damaging distribution line",
  "Strong wind causing conductor oscillation and contact",
]

const WEATHER_RAIN_REASONS = [
  "Heavy rainfall flooding substation equipment",
  "Lightning strike on distribution transformer",
  "Rainwater affecting outdoor electrical connections",
  "Waterlogging in substation affecting operations",
  "Lightning-induced overvoltage tripping circuit breaker",
]

const WEATHER_EXTREME_REASONS = [
  "Severe thunderstorm causing line damage",
  "Storm surge causing temporary protection tripping",
  "Multiple simultaneous lightning strikes in area",
  "Hail damage to transformer cooling system",
  "Storm-related voltage transients affecting network",
]

function selectWeatherReason(weatherData: WeatherContext): string {
  const hasExtremeWind = weatherData.windSpeed > 50
  const hasHeavyRain = weatherData.rainfall > 20
  const hasModerateWind = weatherData.windSpeed > 30
  const hasModerateRain = weatherData.rainfall > 10

  // Extreme conditions
  if ((hasExtremeWind || hasHeavyRain) && hasModerateRain) {
    const reasons = WEATHER_EXTREME_REASONS
    return reasons[Math.floor(Math.random() * reasons.length)]
  }

  // Strong wind
  if (hasExtremeWind || (hasModerateWind && weatherData.rainfall > 5)) {
    const reasons = WEATHER_WIND_REASONS
    return reasons[Math.floor(Math.random() * reasons.length)]
  }

  // Heavy rain
  if (hasHeavyRain || (hasModerateRain && weatherData.weatherCode <= 80)) {
    const reasons = WEATHER_RAIN_REASONS
    return reasons[Math.floor(Math.random() * reasons.length)]
  }

  // Moderate storm
  if (hasModerateWind && hasModerateRain) {
    const reasons = WEATHER_EXTREME_REASONS
    return reasons[Math.floor(Math.random() * reasons.length)]
  }

  // Default weather reason
  return WEATHER_WIND_REASONS[Math.floor(Math.random() * WEATHER_WIND_REASONS.length)]
}

export async function validateOutageReport(
  area: string,
  landmark: string,
  reportedBy: string
): Promise<OutageValidationDetails> {
  // Check for scheduled maintenance
  const scheduledMaintenance = mockUtilityOutages.find((u) =>
    area.toLowerCase().includes(u.area.split(" - ")[0].toLowerCase())
  )

  if (scheduledMaintenance) {
    return {
      isValid: true,
      statusCode: "SCHEDULED_MAINTENANCE",
      reason: `Scheduled ${scheduledMaintenance.type} by ${scheduledMaintenance.source}`,
      suggestion: `This is planned maintenance. Power will be restored by ${scheduledMaintenance.endTime}`,
      confidence: 0.95,
      actionableInsight: "This is expected downtime. No immediate action needed.",
    }
  }

  // Get weather data for the area
  const weatherData = await getWeatherForArea(area)

  // Check grid status using new grid-status service
  const gridHasPower = isGridPowerOn(area)
  const existingOutage = findExistingOutage(area)

  // Determine weather severity
  const isSevereWeather =
    weatherData.windSpeed > SEVERE_WIND_THRESHOLD ||
    weatherData.rainfall > HEAVY_RAIN_THRESHOLD ||
    WEATHER_CODE_SEVERE.includes(weatherData.weatherCode)

  // Case 1: Power available AND existing outage (contradiction - already registered)
  if (existingOutage) {
    return {
      isValid: true,
      statusCode: "REAL_OUTAGE",
      reason: `Outage already registered in system: ${existingOutage.cause}`,
      suggestion: `Status: ${existingOutage.status}. Crew: ${existingOutage.assignedCrew || "Dispatching"}. ETA: ${existingOutage.eta}`,
      weatherData,
      confidence: 1.0,
      actionableInsight: "This outage is already being handled. Please wait for restoration.",
    }
  }

  // Case 2: Power available in grid + no severe weather = Invalid complaint
  if (gridHasPower && !isSevereWeather) {
    return {
      isValid: false,
      statusCode: "POWER_AVAILABLE",
      reason: `Invalid complaint: Our grid monitoring system confirms power is currently ON in ${area}. The outage appears to be local to your connection.`,
      suggestion:
        "Please check: (1) Your circuit breaker status, (2) Local fuse/meter readings, (3) Call a licensed electrician to inspect your home wiring, (4) Contact neighbors to verify their power status.",
      weatherData,
      confidence: 0.95,
      actionableInsight:
        "False report - Local issue only. No grid-level intervention needed. Redirect to local electrician.",
    }
  }

  // Case 3: Power OFF in grid + severe weather = Weather-related outage
  if (!gridHasPower && isSevereWeather) {
    const weatherReason = selectWeatherReason(weatherData)
    return {
      isValid: true,
      statusCode: "WEATHER_RELATED",
      reason: weatherReason,
      suggestion: `Severe weather: ${weatherData.description} (Wind: ${weatherData.windSpeed} km/h, Rain: ${weatherData.rainfall}mm). Crews dispatched with safety precautions. Estimated restoration: 2-4 hours after weather clearance.`,
      weatherData,
      confidence: 0.92,
      actionableInsight:
        "High-priority weather emergency. Dispatch experienced crew immediately. Monitor weather updates for safety.",
    }
  }

  // Case 4: Power OFF in grid + normal weather = Technical fault
  if (!gridHasPower && !isSevereWeather) {
    const techReason = TECHNICAL_REASONS[Math.floor(Math.random() * TECHNICAL_REASONS.length)]
    return {
      isValid: true,
      statusCode: "TECHNICAL_FAULT",
      reason: techReason,
      suggestion: `Grid outage confirmed. Weather is normal (Wind: ${weatherData.windSpeed} km/h, Temp: ${weatherData.temperature}°C). Technical team investigating. Standard ETA: 1-2 hours.`,
      weatherData,
      confidence: 0.88,
      actionableInsight: "Confirmed technical fault. Safe working conditions. Dispatch crew for immediate repair.",
    }
  }

  // Case 5: Power available but severe weather (local damage possible)
  if (gridHasPower && isSevereWeather) {
    const weatherReason = selectWeatherReason(weatherData)
    return {
      isValid: true,
      statusCode: "WEATHER_RELATED",
      reason: weatherReason,
      suggestion: `Grid has power, but severe weather: ${weatherData.description} (Wind: ${weatherData.windSpeed} km/h, Rain: ${weatherData.rainfall}mm). Local infrastructure may be damaged. Check connections.`,
      weatherData,
      confidence: 0.85,
      actionableInsight:
        "Possible local damage from severe weather. Check local transformer/poles. Dispatch crew if damage confirmed.",
    }
  }

  // Default case
  return {
    isValid: true,
    statusCode: "TECHNICAL_FAULT",
    reason: "Under investigation",
    suggestion: "Our AI system is analyzing grid data to determine the cause.",
    weatherData,
    confidence: 0.7,
    actionableInsight: "Dispatch crew to assess situation and provide real-time updates.",
  }
}

// Helper function to get a reasonable estimated restoration time
export function getEstimatedRestorationTime(validationDetails: OutageValidationDetails): string {
  switch (validationDetails.statusCode) {
    case "SCHEDULED_MAINTENANCE":
      return "As per scheduled time"
    case "WEATHER_RELATED":
      return "2-4 hours (pending weather clearance)"
    case "TECHNICAL_FAULT":
      return "1-2 hours"
    case "POWER_AVAILABLE":
      return "N/A - Power available"
    default:
      return "1-2 hours"
  }
}
