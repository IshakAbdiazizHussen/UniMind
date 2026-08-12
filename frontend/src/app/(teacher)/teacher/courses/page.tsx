"use client";

import { useTeacherDashboardQuery } from "@/lib/queries/teacher";
import { BookOpen, Bot, CircleAlert, Plus, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function TeacherCoursesPage() {
  const { data, isLoading, error } = useTeacherDashboardQuery();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "READY" | "PROCESSING" | "FAILED">("ALL");

  const rows = useMemo(() => {
    const source = data?.courses ?? [];
    return source.filter((course) => {
      const matchesQuery = course.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchesStatus = statusFilter === "ALL" || course.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [data?.courses, query, statusFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header & Controls */}
      <section className="rounded-xl border border-border bg-background p-6 shadow-sm animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">All Courses</p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Manage Your Courses</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative group min-w-[240px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search resources..."
                className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-10 pr-4 text-sm transition-all focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-1">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as "ALL" | "READY" | "PROCESSING" | "FAILED")
                }
                className="h-9 bg-transparent text-[10px] font-bold uppercase tracking-widest text-muted-foreground outline-none cursor-pointer hover:text-foreground transition-colors"
              >
                <option value="ALL">All Status</option>
                <option value="READY">Ready</option>
                <option value="PROCESSING">Active</option>
                <option value="FAILED">Issues</option>
              </select>
            </div>

            <Link
              href="/teacher/courses/new"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-white shadow-sm hover:opacity-90 active:scale-[0.98] transition-all"
            >
              <Plus className="h-4 w-4" />
              Create New
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="rounded-xl border border-border bg-background p-8 shadow-sm animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg shadow-sm">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Active Courses</h2>
          </div>
          <div className="rounded-full border border-border bg-muted/40 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {rows.length} Total Results
          </div>
        </div>

        {error ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50/50 p-4 flex items-center gap-3 text-sm font-semibold text-red-600">
            <CircleAlert className="h-5 w-5" />
            {error instanceof Error ? error.message : "Failed to load courses"}
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl border border-border bg-muted/40" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-border bg-muted/40 px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-muted-foreground shadow-sm mb-4">
              <Search className="h-8 w-8" />
            </div>
            <p className="text-lg font-bold text-foreground uppercase tracking-tight">No matches found</p>
            <p className="mt-1 text-sm text-muted-foreground font-medium">Try adjusting your filters or course search query.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
            <table className="min-w-full divide-y divide-border/40">
              <thead>
                <tr className="bg-muted/50 text-left">
                  <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Course Details</th>
                  <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Semester</th>
                  <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Materials</th>
                  <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">AI Progress</th>
                  <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 bg-white">
                {rows.map((course) => (
                  <tr key={course.id} className="group transition-colors hover:bg-muted/50">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-lg group-hover:bg-primary group-hover:text-white transition-all duration-300">
                          {course.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-foreground group-hover:text-primary transition-colors uppercase tracking-tight">{course.name}</div>
                          <span className="mt-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Course</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="rounded-lg border border-border bg-muted/40 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                        {course.semesterName}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="text-[11px] font-bold text-foreground uppercase tracking-tight">
                        {course.completedChapters} <span className="text-muted-foreground font-medium lowercase tracking-normal">units</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-2 min-w-[200px]">
                        <div className="flex items-center justify-between">
                          <StatusPill status={course.status} />
                          <span className="text-[11px] font-bold text-primary">{course.progress}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-1000 ease-out shadow-[0_0_8px_hsl(var(--primary)/0.3)]"
                            style={{ width: `${Math.min(100, Math.max(0, course.progress))}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={`/teacher/courses/${course.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-foreground border border-border shadow-sm hover:border-primary hover:text-primary transition-all group-hover:shadow-md"
                      >
                        Manage
                        <Plus className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {!isLoading && !error && (data?.courses?.length ?? 0) === 0 ? (
        <div className="rounded-xl bg-primary/5 border border-primary/10 p-4 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1">No Courses Yet</p>
          <p className="text-xs font-medium text-primary/70 italic">Create your first course to begin.</p>
        </div>
      ) : null}
    </div>
  );
}

function StatusPill({ status }: { status: "READY" | "PROCESSING" | "FAILED" }) {
  if (status === "PROCESSING") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-amber-600">
        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
        Processing
      </span>
    );
  }
  if (status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-destructive">
        <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
        Issues Detected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-primary">
      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
      Ready
    </span>
  );
}
