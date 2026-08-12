"use client";

import Link from "next/link";
import { BookOpen, Search } from "lucide-react";
import { formatInstructorName } from "@/lib/name-format";
import { useStudentDashboardQuery } from "@/lib/queries/student";
import { useMemo, useState } from "react";

export default function StudentCoursesPage() {
  const { data, isLoading, isError, error } = useStudentDashboardQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "ready" | "in-progress">("all");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/30" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="h-56 animate-pulse rounded-xl border border-border bg-muted/30" />
          <div className="h-56 animate-pulse rounded-xl border border-border bg-muted/30" />
          <div className="h-56 animate-pulse rounded-xl border border-border bg-muted/30" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        {(error as Error | undefined)?.message ?? "Failed to load courses"}
      </div>
    );
  }

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.courses.filter((course) => {
      const matchesQuery =
        !query ||
        course.name.toLowerCase().includes(query) ||
        course.teacherName.toLowerCase().includes(query) ||
        course.semesterName.toLowerCase().includes(query);
      if (!matchesQuery) return false;
      if (filter === "all") return true;
      if (filter === "ready") return course.completedChapters > 0;
      return course.completedChapters === 0;
    });
  }, [data.courses, filter, search]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-background p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">My Courses</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Browse your enrolled sections and continue from chapter-level learning.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <StatPill label="Total" value={data.courses.length} />
            <StatPill label="Ready" value={data.courses.filter((course) => course.completedChapters > 0).length} />
            <StatPill label="Processing" value={data.courses.filter((course) => course.completedChapters === 0).length} />
            <StatPill label="Chapters" value={data.courses.reduce((total, course) => total + course.chapterCount, 0)} />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by course, instructor, or semester..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="inline-flex w-full rounded-lg border border-border bg-background p-1 text-xs font-semibold sm:w-auto">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`flex-1 rounded-md px-3 py-1.5 sm:flex-none ${filter === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("ready")}
              className={`flex-1 rounded-md px-3 py-1.5 sm:flex-none ${filter === "ready" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Ready
            </button>
            <button
              type="button"
              onClick={() => setFilter("in-progress")}
              className={`flex-1 rounded-md px-3 py-1.5 sm:flex-none ${filter === "in-progress" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              In Progress
            </button>
          </div>
        </div>
      </section>

      {!data.courses.length ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-10 text-center text-sm text-muted-foreground">
          No enrolled courses yet.
        </div>
      ) : !filteredCourses.length ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-10 text-center text-sm text-muted-foreground">
          No courses match your current filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <article key={course.id} className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
              <div className="h-16 bg-primary/8 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                    {course.semesterName}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {course.completedChapters}/{course.chapterCount} ready
                  </span>
                </div>
              </div>
              <div className="space-y-3 p-4">
                <p className="text-lg font-semibold text-foreground sm:text-xl">{course.name}</p>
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
                <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  {course.chapterCount} chapters
                </p>
                <Link
                  href={`/student/courses/${course.id}`}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted"
                >
                  Open Course
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-bold text-foreground">{value}</p>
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
