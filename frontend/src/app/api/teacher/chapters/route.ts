import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type ErrorBody = {
  message?: string | string[];
};

function extractMessage(body: unknown, fallback: string): string {
  const payload = body as ErrorBody | null;
  if (!payload?.message) {
    return fallback;
  }
  return Array.isArray(payload.message) ? payload.message.join(", ") : payload.message;
}

export async function POST(request: Request) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const incoming = await request.formData();
  const title = String(incoming.get("title") ?? "").trim();
  const courseInstanceId = String(incoming.get("courseInstanceId") ?? "").trim();
  const file = incoming.get("file");

  if (!title || !courseInstanceId || !(file instanceof File)) {
    return NextResponse.json({ error: "title, courseInstanceId and file are required" }, { status: 400 });
  }

  const form = new FormData();
  form.append("title", title);
  form.append("courseInstanceId", courseInstanceId);
  form.append("file", file);

  const backendResponse = await fetch(`${getBackendBaseUrl()}/chapters`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: form,
    cache: "no-store"
  });

  const backendBody = (await backendResponse.json().catch(() => null)) as Record<string, unknown> | ErrorBody | null;
  if (!backendResponse.ok) {
    return NextResponse.json(
      { error: extractMessage(backendBody, "Failed to upload chapter") },
      { status: backendResponse.status || 500 }
    );
  }

  return NextResponse.json(backendBody);
}

