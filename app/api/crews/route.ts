import { NextResponse } from "next/server"
import { mockCrews } from "@/lib/mock-data"

export async function GET() {
  return NextResponse.json(mockCrews)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { crewId, outageId } = body

  const crew = mockCrews.find((c) => c.id === crewId)
  if (!crew) {
    return NextResponse.json({ error: "Crew not found" }, { status: 404 })
  }

  if (crew.status === "deployed") {
    return NextResponse.json({ error: "Crew already deployed" }, { status: 400 })
  }

  return NextResponse.json({
    success: true,
    message: `${crew.name} assigned to outage ${outageId}`,
    crew: { ...crew, status: "deployed", currentAssignment: outageId },
  })
}
