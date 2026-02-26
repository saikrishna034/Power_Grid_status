"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Zap, BrainCircuit, CheckCircle2, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

const areas = [
  "Vijayawada Central",
  "Vijayawada South",
  "Guntur South",
  "Guntur North",
  "Tenali East",
  "Mangalagiri West",
  "Amaravati Zone-3",
  "Narasaraopet",
  "Tadepalli Industrial",
  "Kondapalli",
]

interface ReportResult {
  isScheduled: boolean
  message: string
  validationDetails?: {
    isValid: boolean
    statusCode: string
    reason: string
    suggestion: string
    actionableInsight: string
    confidence: number
  }
  outage: {
    id: string
    cause: string
    eta: string
    type: string
    status: string
    validationStatus?: string
    validationReason?: string
    validationSuggestion?: string
    validationConfidence?: number
  }
}

export function ReportOutageForm() {
  const [area, setArea] = useState("")
  const [landmark, setLandmark] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ReportResult | null>(null)
  const [analysisPhase, setAnalysisPhase] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    const phases = [
      "Connecting to grid sensors...",
      "Analyzing voltage patterns...",
      "Cross-referencing utility data...",
      "Running AI classification...",
    ]

    for (const phase of phases) {
      setAnalysisPhase(phase)
      await new Promise((r) => setTimeout(r, 600))
    }

    try {
      const res = await fetch("/api/outages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ area, landmark, description }),
      })
      const data = await res.json()
      setResult(data)
      toast.success("Report submitted", { description: data.message })
    } catch {
      toast.error("Failed to submit report")
    } finally {
      setLoading(false)
      setAnalysisPhase("")
    }
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Zap className="h-5 w-5 text-primary" />
          Report Power Outage
        </CardTitle>
        <CardDescription>Submit an outage report and our AI will analyze the grid data</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col items-center gap-4 py-8">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <BrainCircuit className="h-6 w-6 animate-pulse text-primary" />
              </div>
            </div>
            <div className="text-center">
              <p className="font-medium text-foreground">Analyzing Grid Data...</p>
              <p className="mt-1 text-sm text-muted-foreground">{analysisPhase}</p>
            </div>
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground">Please wait while our AI processes your report</span>
            </div>
          </div>
        ) : result ? (
          <div className="space-y-4">
            {/* Validation Status */}
            <div className={`flex items-start gap-3 rounded-lg border p-4 ${
              result.outage.validationStatus === "POWER_AVAILABLE"
                ? "border-red-300/50 bg-red-50/50"
                : result.outage.validationStatus === "WEATHER_RELATED"
                ? "border-amber-300/50 bg-amber-50/50"
                : "border-blue-300/50 bg-blue-50/50"
            }`}>
              {result.outage.validationStatus === "POWER_AVAILABLE" ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              ) : result.outage.validationStatus === "WEATHER_RELATED" ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {result.outage.validationStatus === "POWER_AVAILABLE"
                    ? "Invalid Complaint"
                    : result.outage.validationStatus === "WEATHER_RELATED"
                    ? "Weather-Related Outage"
                    : result.outage.validationStatus === "REAL_OUTAGE"
                    ? "Outage Confirmed"
                    : "Outage Registered"}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">{result.outage.validationReason}</p>
                
                {result.outage.validationStatus === "POWER_AVAILABLE" && (
                  <div className="mt-3 rounded-lg border border-red-200/50 bg-red-100/20 p-3">
                    <p className="text-xs font-medium text-red-900 mb-2">What You Can Do:</p>
                    <ul className="text-xs text-red-800 space-y-1 list-disc list-inside">
                      <li>Check your circuit breaker and fuse box</li>
                      <li>Test power with multiple devices</li>
                      <li>Verify neighbors have power</li>
                      <li>Contact a local electrician to inspect wiring</li>
                    </ul>
                  </div>
                )}
                
                {result.outage.validationSuggestion && (
                  <p className="mt-3 text-xs text-muted-foreground italic">{result.outage.validationSuggestion}</p>
                )}
                
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary/50"></div>
                  <span>Confidence: {Math.round((result.outage.validationConfidence || 0) * 100)}%</span>
                </div>
              </div>
            </div>

            {/* Report Details */}
            <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-muted-foreground">Report ID</p>
                  <p className="font-medium text-foreground">{result.outage.id}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium text-foreground capitalize">{result.outage.status}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Cause</p>
                  <p className="font-medium text-foreground text-xs">{result.outage.cause}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ETA</p>
                  <p className="font-medium text-foreground">{result.outage.eta}</p>
                </div>
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { setResult(null); setArea(""); setLandmark(""); setDescription("") }}>
              Submit Another Report
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="area">Area / Address</Label>
              <Select value={area} onValueChange={setArea} required>
                <SelectTrigger id="area">
                  <SelectValue placeholder="Select your area" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map((a) => (
                    <SelectItem key={a} value={a}>{a}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="landmark">Nearest Landmark</Label>
              <Input
                id="landmark"
                placeholder="e.g., Near bus stand, opposite hospital"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Issue Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the power issue you are experiencing..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              <Zap className="mr-2 h-4 w-4" />
              Submit Report
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
