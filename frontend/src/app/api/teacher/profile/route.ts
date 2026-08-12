import { AuthUser } from "@/lib/auth-types";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type FacultyRecord = {
  id: string;
  name: string;
};

export async function GET() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const authHeaders = { Authorization: `Bearer ${token}` };

  const meResponse = await fetch(`${getBackendBaseUrl()}/auth/me`, {
    method: "GET",
    headers: authHeaders,
    cache: "no-store"
  });

  if (!meResponse.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const me = (await meResponse.json()) as AuthUser & { fullName?: string };
  if (me.role !== "TEACHER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const facultiesResponse = await fetch(`${getBackendBaseUrl()}/faculties`, {
    method: "GET",
    headers: authHeaders,
    cache: "no-store"
  });

  const facultiesBody = (await facultiesResponse.json().catch(() => [])) as FacultyRecord[];
  if (!facultiesResponse.ok) {
    return NextResponse.json({ error: "Failed to load faculty data" }, { status: facultiesResponse.status || 502 });
  }

  const facultyName = facultiesBody.find((faculty) => faculty.id === me.facultyId)?.name ?? "Faculty";

  return NextResponse.json({
    fullName: me.fullName ?? "Teacher",
    avatarUrl: me.avatarUrl ?? null,
    email: me.email,
    facultyName,
    role: me.role
  });
}
