import { AuthUser } from "@/lib/auth-types";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash } from "crypto";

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
  if (me.role !== "STUDENT") {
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
  const resolvedAvatarUrl = resolveAvatarUrl(me.avatarUrl ?? null, me.email);

  return NextResponse.json({
    fullName: me.fullName ?? "Student",
    avatarUrl: resolvedAvatarUrl,
    email: me.email,
    facultyName,
    role: me.role
  });
}

function resolveAvatarUrl(avatarUrl: string | null, email: string): string {
  const cleanedAvatar = avatarUrl?.trim();
  if (cleanedAvatar) return cleanedAvatar;

  const normalizedEmail = email.trim().toLowerCase();
  const md5 = createHash("md5").update(normalizedEmail).digest("hex");
  return `https://www.gravatar.com/avatar/${md5}?s=160&d=identicon&r=g`;
}
