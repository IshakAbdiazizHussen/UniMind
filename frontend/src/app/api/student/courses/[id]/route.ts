import { AuthUser } from "@/lib/auth-types";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type CourseInstanceRecord = {
  id: string;
  createdAt: string;
  teacher?: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl?: string | null;
  };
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
  updatedAt: string;
  createdAt: string;
};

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
  const me = (await meResponse.json()) as AuthUser;
  if (me.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const instancesResponse = await fetch(`${getBackendBaseUrl()}/course-instances`, {
    method: "GET",
    headers: authHeaders,
    cache: "no-store"
  });
  if (!instancesResponse.ok) {
    return NextResponse.json({ error: "Failed to load course instances" }, { status: 502 });
  }

  const instances = (await instancesResponse.json()) as CourseInstanceRecord[];
  const instance = instances.find((item) => item.id === id);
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
  if (!chaptersResponse.ok) {
    return NextResponse.json({ error: "Failed to load chapters" }, { status: 502 });
  }

  const chapters = (await chaptersResponse.json()) as ChapterRecord[];
  const completed = chapters.filter((chapter) => chapter.status === "COMPLETED").length;
  const processing = chapters.filter((chapter) => chapter.status === "PROCESSING").length;
  const failed = chapters.filter((chapter) => chapter.status === "FAILED").length;

  return NextResponse.json({
    course: {
      id: instance.id,
      name: instance.courseTemplate?.name ?? "Untitled Course",
      semesterName: instance.semester?.name ?? "Semester",
      teacherName: instance.teacher?.fullName ?? "Instructor",
      teacherAvatarUrl: instance.teacher?.avatarUrl ?? null,
      code: `CRS-${instance.id.slice(0, 4).toUpperCase()}`
    },
    stats: {
      totalChapters: chapters.length,
      completed,
      processing,
      failed
    },
    chapters: chapters.map((chapter, index) => ({
      id: chapter.id,
      number: index + 1,
      title: chapter.title,
      status: chapter.status,
      updatedAt: chapter.updatedAt,
      summaryReady: chapter.status === "COMPLETED",
      quizReady: chapter.status === "COMPLETED"
    }))
  });
}
