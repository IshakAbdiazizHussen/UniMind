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
  createdAt: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  courseInstanceId: string;
};

type FacultyRecord = {
  id: string;
  name: string;
};

type ErrorBody = { message?: string | string[] };

function extractMessage(body: unknown, fallback: string): string {
  const payload = body as ErrorBody | null;
  if (!payload?.message) return fallback;
  return Array.isArray(payload.message) ? payload.message.join(", ") : payload.message;
}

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

  const [instancesResponse, chaptersResponse, facultiesResponse] = await Promise.all([
    fetch(`${getBackendBaseUrl()}/course-instances`, {
      method: "GET",
      headers: authHeaders,
      cache: "no-store"
    }),
    fetch(`${getBackendBaseUrl()}/chapters`, {
      method: "GET",
      headers: authHeaders,
      cache: "no-store"
    }),
    fetch(`${getBackendBaseUrl()}/faculties`, {
      method: "GET",
      headers: authHeaders,
      cache: "no-store"
    })
  ]);

  if (!instancesResponse.ok) {
    const body = await instancesResponse.json().catch(() => null);
    return NextResponse.json(
      { error: extractMessage(body, "Failed to load student course instances") },
      { status: instancesResponse.status || 502 }
    );
  }
  if (!chaptersResponse.ok) {
    const body = await chaptersResponse.json().catch(() => null);
    return NextResponse.json(
      { error: extractMessage(body, "Failed to load student chapters") },
      { status: chaptersResponse.status || 502 }
    );
  }
  if (!facultiesResponse.ok) {
    const body = await facultiesResponse.json().catch(() => null);
    return NextResponse.json(
      { error: extractMessage(body, "Failed to load faculties") },
      { status: facultiesResponse.status || 502 }
    );
  }

  const availableResponse = await fetch(`${getBackendBaseUrl()}/course-instances/available`, {
    method: "GET",
    headers: authHeaders,
    cache: "no-store"
  });

  const instances = (await instancesResponse.json()) as CourseInstanceRecord[];
  const chapters = (await chaptersResponse.json()) as ChapterRecord[];
  const faculties = (await facultiesResponse.json()) as FacultyRecord[];
  const availableInstances = availableResponse.ok
    ? ((await availableResponse.json()) as CourseInstanceRecord[])
    : [];

  const facultyName = faculties.find((faculty) => faculty.id === me.facultyId)?.name ?? "Faculty";
  const semesterName = instances[0]?.semester?.name ?? "Current Semester";

  const chaptersByInstance = new Map<string, ChapterRecord[]>();
  for (const chapter of chapters) {
    const current = chaptersByInstance.get(chapter.courseInstanceId) ?? [];
    current.push(chapter);
    chaptersByInstance.set(chapter.courseInstanceId, current);
  }

  const courses = instances.map((instance) => {
    const instanceChapters = chaptersByInstance.get(instance.id) ?? [];
    const completedCount = instanceChapters.filter((chapter) => chapter.status === "COMPLETED").length;
    const totalCount = instanceChapters.length;
    return {
      id: instance.id,
      name: instance.courseTemplate?.name ?? "Untitled Course",
      semesterName: instance.semester?.name ?? "Semester",
      teacherName: instance.teacher?.fullName ?? "Instructor",
      teacherAvatarUrl: instance.teacher?.avatarUrl ?? null,
      chapterCount: totalCount,
      completedChapters: completedCount
    };
  });

  const availableChapters = chapters.filter((chapter) => chapter.status === "COMPLETED").length;
  const processingChapters = chapters.filter((chapter) => chapter.status === "PROCESSING").length;

  const recentInsights = chapters
    .filter((chapter) => chapter.status === "COMPLETED")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 2)
    .map((chapter) => ({
      chapterId: chapter.id,
      title: chapter.title,
      detail: "Summary and quiz are ready for review."
    }));

  return NextResponse.json({
    student: {
      id: me.sub,
      fullName: me.fullName ?? "Student",
      email: me.email
    },
    header: {
      facultyName,
      semesterName
    },
    stats: {
      enrolledCourses: courses.length,
      availableChapters,
      processingChapters
    },
    courses,
    availableCourses: availableInstances.map((instance) => ({
      id: instance.id,
      name: instance.courseTemplate?.name ?? "Untitled Course",
      semesterName: instance.semester?.name ?? "Semester",
      teacherName: instance.teacher?.fullName ?? "Instructor",
      teacherAvatarUrl: instance.teacher?.avatarUrl ?? null
    })),
    recentInsights
  });
}
