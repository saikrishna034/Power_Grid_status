import { NextResponse } from "next/server"
import { mockUtilityOutages } from "@/lib/mock-data"

export async function GET() {
  return NextResponse.json(mockUtilityOutages)
}
