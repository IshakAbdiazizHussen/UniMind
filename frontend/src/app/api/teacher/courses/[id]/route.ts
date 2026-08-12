import { AuthUser } from "@/lib/auth-types";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type CourseInstanceRecord = {
  id: string;
  createdAt: string;
  semester?: {
    id: string;
    name: string;
  };
  courseTemplate?: {
    id: string;
    name: string;
  };
};

type ChapterRecord = {
  id: string;
  title: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  filePath: string;
  isPublished?: boolean;
  summary?: { id: string } | null;
  quiz?: { id: string } | null;
  mindMap?: { id: string } | null;
  videoRecommendations?: { id: string } | null;
  shares?: Array<{ shareId: string }>;
  updatedAt: string;
  createdAt: string;
};

type ErrorBody = { message?: string | string[] };

function extractMessage(body: unknown, fallback: string): string {
  const payload = body as ErrorBody | null;
  if (!payload?.message) {
    return fallback;
  }
  return Array.isArray(payload.message) ? payload.message.join(", ") : payload.message;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Course id is required" }, { status: 400 });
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

  const instancesResponse = await fetch(`${getBackendBaseUrl()}/course-instances`, {
    method: "GET",
    headers: authHeaders,
    cache: "no-store"
  });
  const instancesBody = (await instancesResponse.json().catch(() => [])) as CourseInstanceRecord[] | ErrorBody;
  if (!instancesResponse.ok) {
    return NextResponse.json(
      { error: extractMessage(instancesBody, "Failed to load course instance") },
      { status: instancesResponse.status }
    );
  }

  const instance = (instancesBody as CourseInstanceRecord[]).find((courseInstance) => courseInstance.id === id);
  if (!instance) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const chaptersResponse = await fetch(
    `${getBackendBaseUrl()}/chapters?courseInstanceId=${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: authHeaders,
      cache: "no-store"
    }
  );
  const chaptersBody = (await chaptersResponse.json().catch(() => [])) as ChapterRecord[] | ErrorBody;
  if (!chaptersResponse.ok) {
    return NextResponse.json(
      { error: extractMessage(chaptersBody, "Failed to load chapters") },
      { status: chaptersResponse.status }
    );
  }

  const chapters = chaptersBody as ChapterRecord[];
  const totalChapters = chapters.length;
  const aiProcessed = chapters.filter((chapter) => chapter.status === "COMPLETED").length;
  const pendingDrafts = chapters.filter((chapter) => chapter.status === "PROCESSING").length;

  return NextResponse.json({
    course: {
      id: instance.id,
      name: instance.courseTemplate?.name ?? "Untitled Course",
      semesterName: instance.semester?.name ?? "Semester",
      teacherName: me.fullName ?? "Instructor",
      status: "ACTIVE",
      code: `CRS-${instance.id.slice(0, 4).toUpperCase()}`
    },
    stats: {
      totalChapters,
      aiProcessed,
      pendingDrafts
    },
    chapters: chapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      status: chapter.status,
      updatedAt: chapter.updatedAt,
      createdAt: chapter.createdAt,
      fileType: chapter.filePath.toLowerCase().endsWith(".pdf") ? "PDF" : "DOC",
      fileSizeLabel: "n/a",
      isPublished: Boolean(chapter.isPublished && chapter.shares?.length),
      shareId: chapter.shares?.[0]?.shareId ?? null,
      resources: {
        summary: Boolean(chapter.summary),
        quiz: Boolean(chapter.quiz),
        mindmap: Boolean(chapter.mindMap),
        videos: Boolean(chapter.videoRecommendations)
      }
    }))
  });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Course id is required" }, { status: 400 });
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
  const me = (await meResponse.json()) as AuthUser;
  if (me.role !== "TEACHER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const response = await fetch(`${getBackendBaseUrl()}/course-instances/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders,
    cache: "no-store"
  });

  const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
  if (!response.ok) {
    const message = body?.message;
    return NextResponse.json(
      {
        error: Array.isArray(message) ? message.join(", ") : message ?? "Failed to delete course"
      },
      { status: response.status }
    );
  }

  return NextResponse.json({
    message: "Course deleted"
  });
}
