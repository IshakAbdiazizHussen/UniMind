"use client";

import { useTeacherDashboardQuery } from "@/lib/queries/teacher";
import { BookOpen, Bot, Grid2x2, Plus, Brain, ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function TeacherHomePage() {
  const { data, isLoading, error } = useTeacherDashboardQuery();
  const [query, setQuery] = useState("");

  const filteredCourses = useMemo(() => {
    const source = data?.courses ?? [];
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return source;
    }
    return source.filter((course) => course.name.toLowerCase().includes(normalized));
  }, [data?.courses, query]);

  const activeSemesterCount = useMemo(
    () => new Set((data?.courses ?? []).map((course) => course.semesterName).filter(Boolean)).size,
    [data?.courses]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Hero Welcome Section */}
      <section className="animate-fade-in rounded-xl border border-border bg-white p-6 shadow-sm" style={{ animationDelay: "0.1s" }}>
        <div className="grid gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {data?.header.facultyName ?? "Faculty"}
              </span>
              <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                Active Semesters: {activeSemesterCount}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                Welcome back, <span className="text-primary">{data?.teacher.fullName?.split(" ")[0] ?? "Teacher"}</span>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {isLoading
                  ? "Loading your workspace..."
                  : "Manage courses, upload chapter materials, and monitor AI generation from one academic workspace."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/teacher/courses"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60"
              >
                Manage Courses
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {error ? (
              <p className="inline-flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs font-semibold text-destructive">
                {error instanceof Error ? error.message : "Failed to load dashboard"}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <div className="mb-6 flex items-center justify-between px-2">
          <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-foreground">
            <div className="p-2 bg-primary rounded-lg shadow-sm">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            Your Courses
          </h2>
          <div className="flex items-center gap-3">
            <div className="relative hidden w-[280px] sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search courses..."
                className="w-full rounded-lg border border-border bg-background py-2 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/10"
              />
            </div>
            <Link
              href="/teacher/courses/new"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              New Course
            </Link>
            <div className="hidden items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest md:flex">
              <Grid2x2 className="h-4 w-4" />
              Grid View
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-64 animate-pulse rounded-xl border border-border bg-muted/40" />
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-xl border border-border bg-background p-10 text-center">
            <p className="text-lg font-semibold text-foreground">
              {query.trim() ? "No courses match your search." : "You haven't created any courses yet."}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {query.trim()
                ? "Try another keyword or clear the search."
                : "Create your first course to start uploading chapters and generating AI content."}
            </p>
            {!query.trim() ? (
              <Link
                href="/teacher/courses/new"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Create Course
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <Link
                key={course.id}
                href={`/teacher/courses/${course.id}`}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-background p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-md"
              >
                <div className="relative h-32 w-full overflow-hidden rounded-2xl bg-muted/50">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-foreground/5 transition-opacity group-hover:opacity-60" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-10 transition-transform group-hover:scale-110">
                    <Brain className="h-20 w-20 text-foreground" />
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <StatusPill status={course.status} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4 pt-5">
                  <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary">{course.name}</h3>
                  <p className="mt-1 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{course.semesterName}</p>

                  <div className="mt-auto pt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">AI Progress</span>
                      <span className="text-xs font-bold text-primary">{course.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-1000 ease-out shadow-lg shadow-primary/20"
                        style={{ width: `${Math.min(100, Math.max(0, course.progress))}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-4">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      <span className="font-bold text-foreground">{course.completedChapters}</span> / {course.totalChapters} chapters
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary transition-transform group-hover:translate-x-1">
                      Explore
                      <Plus className="h-3 w-3" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}

            <article className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/40 p-8 text-center transition-colors hover:border-primary/20 hover:bg-primary/5">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-primary shadow-sm group">
                <Plus className="h-8 w-8 transition-transform group-hover:rotate-90" />
              </div>
              <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">Add New Course</h3>
              <p className="mt-2 text-sm text-muted-foreground font-medium leading-relaxed max-w-[200px]">
                Create a new course and let AI help you organize your materials.
              </p>
              <Link
                href="/teacher/courses/new"
                className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
              >
                Begin Setup
              </Link>
            </article>
          </div>
        )}
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: "READY" | "PROCESSING" | "FAILED" }) {
  if (status === "PROCESSING") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-700 backdrop-blur-sm">
        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
        Processing
      </span>
    );
  }
  if (status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-destructive/10 border border-destructive/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-destructive backdrop-blur-sm">
        <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 border border-primary/20 shadow-sm px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-primary backdrop-blur-sm">
      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
      AI Verified
    </span>
  );
}
