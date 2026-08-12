import { getBackendBaseUrl } from "@/lib/backend-url";
import { AuthUser } from "@/lib/auth-types";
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
  createdAt: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  courseInstanceId: string;
};

type FacultyRecord = {
  id: string;
  name: string;
};

export async function GET() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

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

  if (!instancesResponse.ok || !chaptersResponse.ok || !facultiesResponse.ok) {
    return NextResponse.json({ error: "Failed to load teacher dashboard data" }, { status: 502 });
  }

  const instances = (await instancesResponse.json()) as CourseInstanceRecord[];
  const chapters = (await chaptersResponse.json()) as ChapterRecord[];
  const faculties = (await facultiesResponse.json()) as FacultyRecord[];

  const facultyName = faculties.find((faculty) => faculty.id === me.facultyId)?.name ?? "Faculty";
  const latestSemesterName = instances[0]?.semester?.name ?? "Current Semester";
  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const chaptersByInstance = new Map<string, ChapterRecord[]>();
  for (const chapter of chapters) {
    const current = chaptersByInstance.get(chapter.courseInstanceId) ?? [];
    current.push(chapter);
    chaptersByInstance.set(chapter.courseInstanceId, current);
  }

  const courses = instances.map((instance) => {
    const instanceChapters = chaptersByInstance.get(instance.id) ?? [];
    const completedCount = instanceChapters.filter((chapter) => chapter.status === "COMPLETED").length;
    const processingCount = instanceChapters.filter((chapter) => chapter.status === "PROCESSING").length;
    const failedCount = instanceChapters.filter((chapter) => chapter.status === "FAILED").length;
    const totalCount = instanceChapters.length;

    const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const status = processingCount > 0 ? "PROCESSING" : failedCount > 0 ? "FAILED" : "READY";

    return {
      id: instance.id,
      name: instance.courseTemplate?.name ?? "Untitled Course",
      semesterName: instance.semester?.name ?? "Semester",
      totalChapters: totalCount,
      completedChapters: completedCount,
      progress,
      status
    };
  });

  const activeCourses = instances.length;
  const aiTasks = chapters.filter((chapter) => chapter.status === "PROCESSING").length;
  const newUploads = chapters.filter((chapter) => new Date(chapter.createdAt).getTime() >= sevenDaysAgoMs).length;

  return NextResponse.json({
    teacher: {
      id: me.sub,
      email: me.email,
      fullName: me.fullName ?? "Teacher"
    },
    header: {
      semesterName: latestSemesterName,
      facultyName
    },
    stats: {
      activeCourses,
      aiTasks,
      newUploads
    },
    courses
  });
}

