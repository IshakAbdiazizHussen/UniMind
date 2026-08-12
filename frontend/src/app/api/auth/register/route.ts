import { getBackendBaseUrl } from "@/lib/backend-url";
import { extractBackendError } from "@/lib/backend-error";
import { LoginResponse } from "@/lib/auth-types";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type RegisterBody = {
  fullName?: string;
  email?: string;
  password?: string;
  role?: "STUDENT" | "TEACHER";
  facultyId?: string;
  semesterId?: string;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as RegisterBody;
  const payload = {
    fullName: body.fullName?.trim() ?? "",
    email: body.email?.trim() ?? "",
    password: body.password ?? "",
    role: body.role ?? "STUDENT",
    facultyId: body.facultyId?.trim() ?? "",
    semesterId: body.semesterId?.trim() || undefined
  };

  if (!payload.fullName || !payload.email || !payload.password || !payload.facultyId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (payload.role === "STUDENT" && !payload.semesterId) {
    return NextResponse.json({ error: "semesterId is required for STUDENT" }, { status: 400 });
  }

  if (payload.role === "TEACHER") {
    delete (payload as { semesterId?: string }).semesterId;
  }

  const registerResponse = await fetch(`${getBackendBaseUrl()}/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store"
  });

  const responseBody = (await registerResponse.json().catch(() => null)) as LoginResponse | unknown;

  if (!registerResponse.ok) {
    const extracted = extractBackendError(responseBody, "Registration failed");
    return NextResponse.json(
      {
        error: extracted.error,
        ...(process.env.NODE_ENV === "production" ? {} : { details: extracted.details })
      },
      { status: registerResponse.status }
    );
  }

  const data = responseBody as LoginResponse;
  const cookieStore = await cookies();
  cookieStore.set("auth_token", data.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });

  return NextResponse.json({ user: data.user });
}
