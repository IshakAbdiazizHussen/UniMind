import { getBackendBaseUrl } from "@/lib/backend-url";
import { NextResponse } from "next/server";

export async function GET(_request: Request, context: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await context.params;
  const response = await fetch(`${getBackendBaseUrl()}/share/chapter/${encodeURIComponent(shareId)}/pdf`, {
    cache: "no-store"
  });

  if (!response.ok || !response.body) {
    return NextResponse.json({ error: "Shared chapter PDF not found" }, { status: response.status || 404 });
  }

  return new NextResponse(response.body, {
    status: response.status,
    headers: {
      "content-type": response.headers.get("content-type") ?? "application/pdf",
      "content-disposition": response.headers.get("content-disposition") ?? "inline"
    }
  });
}
