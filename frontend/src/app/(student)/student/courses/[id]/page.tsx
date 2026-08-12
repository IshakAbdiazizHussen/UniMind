"use client";

import { ChevronRight, Filter } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatInstructorName } from "@/lib/name-format";

type StudentCourseDetailResponse = {
  course: {
    id: string;
    name: string;
    semesterName: string;
    teacherName: string;
    teacherAvatarUrl: string | null;
    code: string;
  };
  stats: {
    totalChapters: number;
    completed: number;
    processing: number;
    failed: number;
  };
  chapters: Array<{
    id: string;
    number: number;
    title: string;
    status: "PROCESSING" | "COMPLETED" | "FAILED";
    updatedAt: string;
    summaryReady: boolean;
    quizReady: boolean;
  }>;
};

type ErrorPayload = { error?: string };

async function fetchCourse(id: string) {
  const response = await fetch(`/api/student/courses/${id}`, { method: "GET", cache: "no-store" });
  const payload = (await response.json().catch(() => null)) as
    | StudentCourseDetailResponse
    | ErrorPayload
    | null;
  if (!response.ok || !payload || !("course" in payload)) {
    throw new Error((payload as ErrorPayload | null)?.error ?? "Failed to load course");
  }
  return payload;
}

export default function StudentCourseDetailPage() {
  const params = useParams<{ id: string }>();
  const courseId = params?.id ?? "";
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["student", "course", courseId],
    queryFn: () => fetchCourse(courseId),
    enabled: Boolean(courseId)
  });

  const chapters = useMemo(() => {
    if (!data) return [];
    const query = search.trim().toLowerCase();
    if (!query) return data.chapters;
    return data.chapters.filter((chapter) => chapter.title.toLowerCase().includes(query));
  }, [data, search]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-xl border border-border bg-muted/30" />
        <div className="h-72 animate-pulse rounded-xl border border-border bg-muted/30" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {(error as Error | undefined)?.message ?? "Failed to load course"}
        </div>
        <Link
          href="/student/courses"
          className="inline-flex items-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
        >
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/student/courses" className="hover:text-foreground">
          Courses
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{data.course.name}</span>
      </div>

      <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {data.course.semesterName}
              </span>
              <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                {data.course.code}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">{data.course.name}</h1>
            <div className="mt-2 flex items-center gap-2">
              {data.course.teacherAvatarUrl ? (
                <img
                  src={data.course.teacherAvatarUrl}
                  alt={data.course.teacherName}
                  className="h-8 w-8 rounded-full border border-border object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                  {getInitials(data.course.teacherName)}
                </div>
              )}
              <p className="text-sm text-muted-foreground">Instructor: {formatInstructorName(data.course.teacherName)}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              View chapter summaries, quiz readiness, and continue learning from processed material.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <StatChip label="Total" value={data.stats.totalChapters} />
            <StatChip label="Ready" value={data.stats.completed} />
            <StatChip label="Processing" value={data.stats.processing} />
            <StatChip label="Failed" value={data.stats.failed} />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-6 border-b border-border">
            <button type="button" className="border-b-2 border-primary pb-3 text-sm font-semibold text-primary">
              Course Chapters
            </button>
          </div>

          <div className="relative w-full max-w-xs">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filter chapters..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {!chapters.length ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 p-10 text-center text-sm text-muted-foreground">
            No chapters match your filter.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {chapters.map((chapter) => (
              <article
                key={chapter.id}
                className={`rounded-xl border bg-background p-5 shadow-sm ${chapter.status === "COMPLETED"
                  ? "border-primary/30"
                  : chapter.status === "PROCESSING"
                    ? "border-amber-300"
                    : "border-destructive/30"
                  }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                    Chapter {String(chapter.number).padStart(2, "0")}
                  </p>
                  <StatusBadge status={chapter.status} />
                </div>
                <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{chapter.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Updated {new Date(chapter.updatedAt).toLocaleDateString()}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {chapter.summaryReady ? (
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      Summary
                    </span>
                  ) : null}
                  {chapter.quizReady ? (
                    <span className="rounded-full border border-secondary/20 bg-secondary/10 px-2.5 py-1 text-[11px] font-semibold text-secondary">
                      Quiz
                    </span>
                  ) : null}
                </div>
                {chapter.status === "COMPLETED" ? (
                  <Link
                    href={`/student/courses/${courseId}/chapters/${chapter.id}`}
                    className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    Open Chapter
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-border text-sm font-semibold text-muted-foreground disabled:opacity-50"
                    disabled
                  >
                    Not Ready
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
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

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
      <p className="text-lg font-bold text-foreground">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: "PROCESSING" | "COMPLETED" | "FAILED" }) {
  if (status === "COMPLETED") {
    return (
      <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
        Ready
      </span>
    );
  }
  if (status === "PROCESSING") {
    return (
      <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
        Processing
      </span>
    );
  }
  return (
    <span className="rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-destructive">
      Failed
    </span>
  );
}
