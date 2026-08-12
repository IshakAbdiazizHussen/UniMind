import { NextRequest, NextResponse } from "next/server";

type JwtPayload = {
  role?: "TEACHER" | "STUDENT";
};

function decodeJwtPayload(token: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as JwtPayload;
    return payload;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get("auth_token")?.value;
  const payload = token ? decodeJwtPayload(token) : null;
  const role = payload?.role;

  const isAuthPage = path === "/login" || path === "/register";
  const isTeacherArea = path.startsWith("/teacher");
  const isStudentArea = path.startsWith("/student");

  if (isAuthPage && role === "TEACHER") {
    return NextResponse.redirect(new URL("/teacher", request.url));
  }
  if (isAuthPage && role === "STUDENT") {
    return NextResponse.redirect(new URL("/student", request.url));
  }

  if ((isTeacherArea || isStudentArea) && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isTeacherArea && role !== "TEACHER") {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (isStudentArea && role !== "STUDENT") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/teacher/:path*", "/student/:path*"]
};
