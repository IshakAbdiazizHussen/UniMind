import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type ChapterRecord = {
  id: string;
  title: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  updatedAt: string;
  createdAt: string;
};

export async function GET(request: NextRequest) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const chapterId = request.nextUrl.searchParams.get("chapterId")?.trim() ?? "";
  const courseInstanceId = request.nextUrl.searchParams.get("courseInstanceId")?.trim() ?? "";
  if (!chapterId || !courseInstanceId) {
    return NextResponse.json({ error: "chapterId and courseInstanceId are required" }, { status: 400 });
  }

  const response = await fetch(
    `${getBackendBaseUrl()}/chapters?courseInstanceId=${encodeURIComponent(courseInstanceId)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    }
  );

  const body = (await response.json().catch(() => [])) as ChapterRecord[] | { message?: string | string[] };
  if (!response.ok) {
    const message = Array.isArray((body as { message?: string | string[] })?.message)
      ? (body as { message: string[] }).message.join(", ")
      : (body as { message?: string })?.message || "Failed to load chapter status";
    return NextResponse.json({ error: message }, { status: response.status || 500 });
  }

  const chapter = (body as ChapterRecord[]).find((item) => item.id === chapterId);
  if (!chapter) {
    return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: chapter.id,
    title: chapter.title,
    status: chapter.status,
    updatedAt: chapter.updatedAt,
    createdAt: chapter.createdAt
  });
}

