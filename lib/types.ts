export type UserRole = "admin" | "customer"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  area: string
}

export type OutageStatus = "active" | "investigating" | "crew-dispatched" | "resolved" | "scheduled"
export type OutageSeverity = "critical" | "high" | "medium" | "low"
export type OutageType = "scheduled" | "unexpected"
export type OutageSource = "customer-report" | "ai-detected" | "utility-data"

export interface WeatherContext {
  windSpeed: number
  rainfall: number
  temperature: number
  humidity: number
  weatherCode: number
  description: string
}

export interface ValidationResult {
  isLikely: boolean
  reason: string
  weatherData: WeatherContext
  confidence: number
}

export interface OutageReport {
  id: string
  area: string
  landmark: string
  description: string
  status: OutageStatus
  cause: string
  eta: string
  severity: OutageSeverity
  source: OutageSource
  assignedCrew: string | null
  createdAt: string
  updatedAt: string
  type: OutageType
  reportedBy: string
  weatherValidation?: ValidationResult
  emailSent?: boolean
  validationStatus?: "REAL_OUTAGE" | "WEATHER_RELATED" | "TECHNICAL_FAULT" | "POWER_AVAILABLE" | "SCHEDULED_MAINTENANCE"
  validationReason?: string
  validationSuggestion?: string
  validationConfidence?: number
}

export interface Crew {
  id: string
  name: string
  status: "available" | "deployed" | "on-break"
  currentAssignment: string | null
  members: number
  phone: string
}

export interface UtilityOutage {
  id: string
  area: string
  startTime: string
  endTime: string
  reason: string
  type: "maintenance" | "upgrade" | "emergency-repair"
  source: "APSPDCL" | "APEPDCL"
}

export interface GridHealth {
  voltage: number
  transformerTemp: number
  loadPercentage: number
  status: "healthy" | "warning" | "critical"
  lastUpdated: string
}

export interface AIAnalysis {
  voltageDropDetection: number
  transformerHealth: number
  weatherRiskImpact: number
  failurePredictionScore: number
  confidenceLevel: number
}

export interface Notification {
  id: string
  title: string
  message: string
  type: "warning" | "info" | "success" | "critical"
  read: boolean
  createdAt: string
}

export interface Complaint {
  id: string
  date: string
  status: "resolved" | "pending" | "in-progress"
  resolutionTime: string
  description: string
}

export interface AnalyticsData {
  outagesPerDay: { date: string; count: number }[]
  causeDistribution: { cause: string; count: number; fill: string }[]
  restorationTime: { area: string; avgMinutes: number; fill: string }[]
  loadVsFailureRisk: { hour: string; load: number; risk: number }[]
}
