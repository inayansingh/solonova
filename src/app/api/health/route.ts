import { NextResponse } from "next/server";
import { BRAND } from "@/config/brand";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: BRAND.name,
    phase: "1-foundation",
    demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
    timestamp: new Date().toISOString(),
  });
}
