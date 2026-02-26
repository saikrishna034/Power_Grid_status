import { NextResponse } from "next/server"
import { mockAIAnalysis } from "@/lib/mock-data"

export async function GET() {
  const jitter = (val: number, range: number) =>
    Math.min(100, Math.max(0, Math.round(val + (Math.random() - 0.5) * range)))

  const analysis = {
    voltageDropDetection: jitter(mockAIAnalysis.voltageDropDetection, 10),
    transformerHealth: jitter(mockAIAnalysis.transformerHealth, 8),
    weatherRiskImpact: jitter(mockAIAnalysis.weatherRiskImpact, 12),
    failurePredictionScore: jitter(mockAIAnalysis.failurePredictionScore, 6),
    confidenceLevel: jitter(mockAIAnalysis.confidenceLevel, 4),
  }

  return NextResponse.json(analysis)
}
