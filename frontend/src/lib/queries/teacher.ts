"use client";

import { useQuery } from "@tanstack/react-query";

export type TeacherDashboardResponse = {
  teacher: {
    id: string;
    email: string;
    fullName: string;
  };
  header: {
    semesterName: string;
    facultyName: string;
  };
  stats: {
    activeCourses: number;
    aiTasks: number;
    newUploads: number;
  };
  courses: Array<{
    id: string;
    name: string;
    semesterName: string;
    totalChapters: number;
    completedChapters: number;
    progress: number;
    status: "READY" | "PROCESSING" | "FAILED";
  }>;
};

export type TeacherProfileResponse = {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  role: "TEACHER" | "STUDENT";
};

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

export const teacherQueryKeys = {
  dashboard: ["teacher", "dashboard"] as const,
  profile: ["teacher", "profile"] as const
};

export function useTeacherDashboardQuery() {
  return useQuery({
    queryKey: teacherQueryKeys.dashboard,
    queryFn: () => fetchJson<TeacherDashboardResponse>("/api/teacher/dashboard", "Failed to load dashboard")
  });
}

export function useTeacherProfileQuery() {
  return useQuery({
    queryKey: teacherQueryKeys.profile,
    queryFn: () => fetchJson<TeacherProfileResponse>("/api/teacher/profile", "Failed to load profile")
  });
}

