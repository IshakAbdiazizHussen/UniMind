import { getBackendBaseUrl } from "@/lib/backend-url";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const facultyId = request.nextUrl.searchParams.get("facultyId")?.trim() ?? "";
  if (!facultyId) {
    return NextResponse.json({ error: "facultyId is required" }, { status: 400 });
  }

  const response = await fetch(
    `${getBackendBaseUrl()}/public/semesters?facultyId=${encodeURIComponent(facultyId)}`,
    {
      method: "GET",
      cache: "no-store"
    }
  );

  const body = await response.json().catch(() => []);
  if (!response.ok) {
    return NextResponse.json({ error: "Failed to fetch semesters" }, { status: response.status });
  }

  return NextResponse.json(body);
}
