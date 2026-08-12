import { getBackendBaseUrl } from "@/lib/backend-url";
import { NextResponse } from "next/server";

export async function GET() {
  const response = await fetch(`${getBackendBaseUrl()}/public/faculties`, {
    method: "GET",
    cache: "no-store"
  });

  const body = await response.json().catch(() => []);
  if (!response.ok) {
    return NextResponse.json({ error: "Failed to fetch faculties" }, { status: response.status });
  }

  return NextResponse.json(body);
}
