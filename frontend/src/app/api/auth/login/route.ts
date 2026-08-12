import { getBackendBaseUrl } from "@/lib/backend-url";
import { extractBackendError } from "@/lib/backend-error";
import { LoginResponse } from "@/lib/auth-types";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email?: string; password?: string };
  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  const backendResponse = await fetch(`${getBackendBaseUrl()}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store"
  });

  const responseBody = (await backendResponse.json().catch(() => null)) as LoginResponse | unknown;

  if (!backendResponse.ok) {
    const extracted = extractBackendError(responseBody, "Login failed");
    return NextResponse.json(
      {
        error: extracted.error,
        ...(process.env.NODE_ENV === "production" ? {} : { details: extracted.details })
      },
      { status: backendResponse.status }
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
