"use client";

import { ArrowRight, BookOpen, CheckCircle2, Clock3, GraduationCap, Sparkles } from "lucide-react";
import Link from "next/link";
import { studentQueryKeys, useStudentDashboardQuery } from "@/lib/queries/student";
import { formatInstructorName } from "@/lib/name-format";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function StudentHomePage() {
  const { data, isLoading, isError, error } = useStudentDashboardQuery();
  const queryClient = useQueryClient();
  const [enrollingId, setEnrollingId] = useState("");
  const [enrollError, setEnrollError] = useState("");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/30" />
        <div className="h-72 animate-pulse rounded-xl border border-border bg-muted/30" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        {(error as Error | undefined)?.message ?? "Failed to load student dashboard"}
      </div>
    );
  }

  async function enrollInCourse(courseInstanceId: string) {
    setEnrollingId(courseInstanceId);
    setEnrollError("");
    try {
      const response = await fetch(`/api/student/course-instances/${courseInstanceId}/enroll`, {
        method: "POST",
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setEnrollError(body?.error ?? "Failed to enroll in course section");
        return;
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.dashboard }),
        queryClient.invalidateQueries({ queryKey: ["student", "course"] }),
        queryClient.invalidateQueries({ queryKey: ["student", "courses"] })
      ]);
    } finally {
      setEnrollingId("");
    }
  }

  const firstName = data.student.fullName.split(" ")[0] || "there";

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="absolute right-8 top-8 hidden h-28 w-28 rounded-full bg-primary/5 blur-3xl sm:block" />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Student Workspace</p>
              <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Good morning, {firstName}.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Continue from your instructor-approved chapters, summaries, quizzes, videos, and grounded AI support.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {data.header.facultyName}
                </span>
                <span className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  {data.header.semesterName}
                </span>
              </div>
            </div>
          </div>
          <div className="border-t border-border bg-slate-50/80 p-5 sm:p-6 lg:border-l lg:border-t-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Today</p>
            <div className="mt-4 grid grid-cols-3 gap-2 lg:grid-cols-1">
              <DashboardMetric icon={CheckCircle2} label="Ready" value={data.stats.availableChapters} tone="primary" />
              <DashboardMetric icon={Clock3} label="Processing" value={data.stats.processingChapters} tone="amber" />
              <DashboardMetric icon={BookOpen} label="Courses" value={data.stats.enrolledCourses} tone="slate" />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Enrolled Courses</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Pick up where you left off</h2>
          </div>
          <span className="text-sm font-medium text-muted-foreground">{data.courses.length} course(s)</span>
        </div>

        {!data.courses.length ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 p-10 text-center">
            <p className="text-base font-semibold text-foreground">No courses assigned yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Courses will appear here once your semester enrollment is active.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.courses.map((course) => (
              <article key={course.id} className="group overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
                <div className="flex items-center justify-between border-b border-border bg-primary/5 px-4 py-3">
                  <span className="rounded-full border border-primary/20 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                    {course.semesterName}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">{course.completedChapters}/{course.chapterCount} ready</span>
                </div>
                <div className="space-y-4 p-4 sm:p-5">
                  <h3 className="line-clamp-2 min-h-[3.5rem] text-xl font-bold leading-tight text-foreground">{course.name}</h3>
                  <div className="flex items-center gap-2">
                    {course.teacherAvatarUrl ? (
                      <img
                        src={course.teacherAvatarUrl}
                        alt={course.teacherName}
                        className="h-7 w-7 rounded-full border border-border object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-semibold text-foreground">
                        {getInitials(course.teacherName)}
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground">{formatInstructorName(course.teacherName)}</p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border bg-slate-50 px-3 py-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {course.chapterCount} chapters
                    </span>
                    <span className="font-semibold text-primary">{course.completedChapters} ready</span>
                  </div>
                  <Link
                    href={`/student/courses/${course.id}`}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
                  >
                    Open Course
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">AI Insights</p>
              <h3 className="text-xl font-bold text-foreground">Recent learning signals</h3>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {data.recentInsights.length ? (
              data.recentInsights.map((insight) => (
                <div key={insight.chapterId} className="rounded-xl border border-border bg-slate-50/80 p-4">
                  <p className="text-sm font-semibold text-foreground">{insight.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{insight.detail}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No insights yet. Once chapters are completed, AI insights will appear here.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Progress</p>
              <h3 className="text-xl font-bold text-foreground">Study status</h3>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <StatusLine icon={CheckCircle2} label="Ready chapters" value={data.stats.availableChapters} />
            <StatusLine icon={Clock3} label="Processing" value={data.stats.processingChapters} />
            <StatusLine icon={BookOpen} label="Enrolled courses" value={data.stats.enrolledCourses} />
          </div>
        </div>
      </section>

      {data.availableCourses.length ? (
        <section className="rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6">
          <h3 className="text-xl font-bold text-foreground">Available Sections</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Enroll in course sections from your semester. Same course can appear with different instructors.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.availableCourses.map((course) => (
              <div key={course.id} className="rounded-xl border border-border bg-slate-50/80 p-4">
                <p className="text-base font-semibold text-foreground">{course.name}</p>
                <div className="mt-1 flex items-center gap-2">
                  {course.teacherAvatarUrl ? (
                    <img
                      src={course.teacherAvatarUrl}
                      alt={course.teacherName}
                      className="h-7 w-7 rounded-full border border-border object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-semibold text-foreground">
                      {getInitials(course.teacherName)}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">{formatInstructorName(course.teacherName)}</p>
                </div>
                <p className="text-sm text-muted-foreground">{course.semesterName}</p>
                <button
                  type="button"
                  onClick={() => void enrollInCourse(course.id)}
                  disabled={enrollingId === course.id}
                  className="mt-3 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-50"
                >
                  {enrollingId === course.id ? "Enrolling..." : "Enroll"}
                </button>
              </div>
            ))}
          </div>
          {enrollError ? (
            <p className="mt-3 text-sm text-destructive">{enrollError}</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

function DashboardMetric({
  icon: Icon,
  label,
  value,
  tone
}: {
  icon: typeof CheckCircle2;
  label: string;
  value: number;
  tone: "primary" | "amber" | "slate";
}) {
  const toneClass =
    tone === "primary"
      ? "bg-primary/10 text-primary"
      : tone === "amber"
        ? "bg-amber-50 text-amber-700"
        : "bg-slate-100 text-slate-700";

  return (
    <div className="rounded-xl border border-border bg-white p-3 shadow-sm lg:p-4">
      <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${toneClass}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-2xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
    </div>
  );
}

function StatusLine({ icon: Icon, label, value }: { icon: typeof CheckCircle2; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-slate-50 px-3 py-3 text-sm text-foreground">
      <span className="inline-flex items-center gap-2 font-medium">
        <Icon className="h-4 w-4 text-primary" />
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return "I";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}
