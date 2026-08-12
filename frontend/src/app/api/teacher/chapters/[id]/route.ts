import { extractBackendError } from "@/lib/backend-error";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { AuthUser } from "@/lib/auth-types";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { NextResponse } from "next/server";

async function ensureTeacher(token: string): Promise<NextResponse | null> {
  const meResponse = await fetch(`${getBackendBaseUrl()}/auth/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (!meResponse.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const me = (await meResponse.json()) as AuthUser;
  if (me.role !== "TEACHER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const denied = await ensureTeacher(token);
  if (denied) return denied;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Chapter id is required" }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as { title?: string } | null;
  const title = body?.title?.trim() ?? "";
  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const response = await fetch(`${getBackendBaseUrl()}/chapters/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ title }),
    cache: "no-store"
  });

  const responseBody = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(responseBody, "Failed to update chapter title");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(responseBody);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const denied = await ensureTeacher(token);
  if (denied) return denied;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Chapter id is required" }, { status: 400 });
  }

  const response = await fetch(`${getBackendBaseUrl()}/chapters/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(body, "Failed to delete chapter");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(body);
}
