import { AuthUser } from "@/lib/auth-types";

function toBase64(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4;
  if (padding === 0) return normalized;
  return normalized + "=".repeat(4 - padding);
}

export function decodeJwtPayload(token: string): AuthUser | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const payload = parts[1];
    const decoded = atob(toBase64(payload));
    const parsed = JSON.parse(decoded) as Partial<AuthUser>;
    if (!parsed?.role || !parsed?.sub || !parsed?.email) {
      return null;
    }
    if (parsed.role !== "STUDENT" && parsed.role !== "TEACHER") {
      return null;
    }
    return {
      sub: parsed.sub,
      email: parsed.email,
      role: parsed.role,
      facultyId: parsed.facultyId ?? "",
      semesterId: parsed.semesterId ?? null
    };
  } catch {
    return null;
  }
}
