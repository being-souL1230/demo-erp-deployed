import { NextResponse } from "next/server";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET() {
  const result = await ensureSeedData();
  return NextResponse.json(result);
}

export async function POST() {
  const result = await ensureSeedData();
  return NextResponse.json(result);
}
