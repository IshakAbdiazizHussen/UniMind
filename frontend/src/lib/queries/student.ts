"use client";

import { useQuery } from "@tanstack/react-query";

type ErrorPayload = {
  error?: string;
};

async function fetchJson<T>(url: string, fallbackError: string): Promise<T> {
  const response = await fetch(url, { method: "GET" });
  const payload = (await response.json().catch(() => null)) as T | ErrorPayload | null;
  if (!response.ok || !payload) {
    throw new Error((payload as ErrorPayload | null)?.error ?? fallbackError);
  }
  return payload as T;
}

export type StudentDashboardResponse = {
  student: {
    id: string;
    fullName: string;
    email: string;
  };
  header: {
    facultyName: string;
    semesterName: string;
  };
  stats: {
    enrolledCourses: number;
    availableChapters: number;
    processingChapters: number;
  };
  courses: Array<{
    id: string;
    name: string;
    semesterName: string;
    teacherName: string;
    teacherAvatarUrl: string | null;
    chapterCount: number;
    completedChapters: number;
  }>;
  availableCourses: Array<{
    id: string;
    name: string;
    semesterName: string;
    teacherName: string;
    teacherAvatarUrl: string | null;
  }>;
  recentInsights: Array<{
    chapterId: string;
    title: string;
    detail: string;
  }>;
};

export type StudentProfileResponse = {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  facultyName?: string;
  role: "TEACHER" | "STUDENT";
};

export const studentQueryKeys = {
  dashboard: ["student", "dashboard"] as const,
  profile: ["student", "profile"] as const
};

export function useStudentDashboardQuery() {
  return useQuery({
    queryKey: studentQueryKeys.dashboard,
    queryFn: () =>
      fetchJson<StudentDashboardResponse>("/api/student/dashboard", "Failed to load student dashboard")
  });
}

export function useStudentProfileQuery() {
  return useQuery({
    queryKey: studentQueryKeys.profile,
    queryFn: () => fetchJson<StudentProfileResponse>("/api/student/profile", "Failed to load student profile")
  });
}
