"use client"

import useSWR from "swr"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { BrainCircuit, Zap, Thermometer, CloudRain, TrendingUp, ShieldCheck } from "lucide-react"
import type { AIAnalysis } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function getLevel(value: number): { label: string; color: string; badgeColor: string } {
  if (value >= 75) return { label: "Critical", color: "text-destructive-foreground", badgeColor: "bg-destructive-foreground/10 text-destructive-foreground border-destructive-foreground/20" }
  if (value >= 50) return { label: "Warning", color: "text-chart-3", badgeColor: "bg-chart-3/10 text-chart-3 border-chart-3/20" }
  if (value >= 25) return { label: "Moderate", color: "text-primary", badgeColor: "bg-primary/10 text-primary border-primary/20" }
  return { label: "Normal", color: "text-chart-4", badgeColor: "bg-chart-4/10 text-chart-4 border-chart-4/20" }
}

function getConfidenceLevel(value: number): { label: string; badgeColor: string } {
  if (value >= 85) return { label: "High", badgeColor: "bg-chart-4/10 text-chart-4 border-chart-4/20" }
  if (value >= 65) return { label: "Good", badgeColor: "bg-primary/10 text-primary border-primary/20" }
  return { label: "Low", badgeColor: "bg-chart-3/10 text-chart-3 border-chart-3/20" }
}

interface AnalysisMetricProps {
  icon: React.ElementType
  title: string
  description: string
  value: number
  isConfidence?: boolean
}

function AnalysisMetric({ icon: Icon, title, description, value, isConfidence }: AnalysisMetricProps) {
  const level = isConfidence ? null : getLevel(value)
  const confidence = isConfidence ? getConfidenceLevel(value) : null

  return (
    <Card className="border-border/50">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
          </div>
          <Badge variant="outline" className={cn("text-xs", isConfidence ? confidence?.badgeColor : level?.badgeColor)}>
            {isConfidence ? confidence?.label : level?.label}
          </Badge>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Detection Score</span>
            <span className={cn("text-lg font-bold", isConfidence ? "text-primary" : level?.color)}>
              {value}%
            </span>
          </div>
          <Progress value={value} className="h-2.5" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function AIAnalysisPage() {
  const { data: analysis, isLoading } = useSWR<AIAnalysis>("/api/ai-analysis", fetcher, {
    refreshInterval: 15000,
  })

  const metrics = analysis
    ? [
        {
          icon: Zap,
          title: "Voltage Drop Detection",
          description: "Monitoring voltage irregularities across grid zones",
          value: analysis.voltageDropDetection,
        },
        {
          icon: Thermometer,
          title: "Transformer Health",
          description: "AI-assessed transformer degradation risk level",
          value: analysis.transformerHealth,
        },
        {
          icon: CloudRain,
          title: "Weather Risk Impact",
          description: "Weather-related outage probability based on forecast data",
          value: analysis.weatherRiskImpact,
        },
        {
          icon: TrendingUp,
          title: "Failure Prediction Score",
          description: "Predictive analysis of imminent component failures",
          value: analysis.failurePredictionScore,
        },
        {
          icon: ShieldCheck,
          title: "AI Confidence Level",
          description: "Overall confidence in the current analysis data",
          value: analysis.confidenceLevel,
          isConfidence: true,
        },
      ]
    : []

  return (
    <>
      <Header title="AI Grid Analysis" />
      <div className="space-y-6 p-4 lg:p-6">
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center gap-3 py-4">
            <div className="relative">
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <BrainCircuit className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">AI Monitoring Active</p>
              <p className="text-xs text-muted-foreground">
                Real-time grid analysis running. Data refreshes every 15 seconds.
              </p>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {metrics.map((metric) => (
              <AnalysisMetric key={metric.title} {...metric} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
