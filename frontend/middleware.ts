import { decodeJwtPayload } from "@/lib/jwt";
import { NextRequest, NextResponse } from "next/server";

function redirectToRoleHome(role: "TEACHER" | "STUDENT", request: NextRequest) {
  const destination = role === "TEACHER" ? "/teacher" : "/student";
  return NextResponse.redirect(new URL(destination, request.url));
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const pathname = request.nextUrl.pathname;
  const isAuthRoute = pathname === "/login" || pathname === "/register";
  const isTeacherRoute = pathname.startsWith("/teacher");
  const isStudentRoute = pathname.startsWith("/student");
  const isProtected = isTeacherRoute || isStudentRoute;

  if (!token) {
    if (isProtected) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  const payload = decodeJwtPayload(token);
  if (!payload) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.set("auth_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0
    });
    return response;
  }

  if (isAuthRoute) {
    return redirectToRoleHome(payload.role, request);
  }

  if (isTeacherRoute && payload.role !== "TEACHER") {
    return redirectToRoleHome(payload.role, request);
  }

  if (isStudentRoute && payload.role !== "STUDENT") {
    return redirectToRoleHome(payload.role, request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/teacher/:path*", "/student/:path*"]
};
