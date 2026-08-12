"use client";

import { CheckCircle2, ChevronRight, Circle, CircleAlert, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

type ChapterStatusResponse = {
  id: string;
  title: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  updatedAt: string;
  createdAt: string;
};

type AvailabilityState = {
  summaryReady: boolean;
  quizReady: boolean;
};

export default function ChapterProcessingPage() {
  const params = useParams<{ id: string; chapterId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const courseId = params?.id ?? "";
  const chapterId = params?.chapterId ?? "";

  const [chapter, setChapter] = useState<ChapterStatusResponse | null>(null);
  const [availability, setAvailability] = useState<AvailabilityState>({ summaryReady: false, quizReady: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!chapterId || !courseId) {
      return;
    }

    let mounted = true;
    let intervalRef: ReturnType<typeof setInterval> | null = null;

    async function fetchStatusAndAvailability() {
      try {
        const response = await fetch(
          `/api/teacher/chapters/status?courseInstanceId=${encodeURIComponent(courseId)}&chapterId=${encodeURIComponent(chapterId)}`,
          {
            method: "GET",
            cache: "no-store"
          }
        );
        const payload = (await response.json().catch(() => null)) as
          | ChapterStatusResponse
          | { error?: string }
          | null;

        if (!mounted) {
          return;
        }

        if (!response.ok || !payload || !("status" in payload)) {
          setError((payload as { error?: string } | null)?.error ?? "Failed to load processing status");
          setLoading(false);
          return;
        }

        setChapter(payload);
        setLoading(false);

        if (payload.status === "COMPLETED") {
          const [summaryRes, quizRes] = await Promise.all([
            fetch(`/api/teacher/chapters/${chapterId}/summary`, { cache: "no-store" }),
            fetch(`/api/teacher/chapters/${chapterId}/quiz`, { cache: "no-store" })
          ]);

          if (!mounted) {
            return;
          }

          setAvailability({
            summaryReady: summaryRes.ok,
            quizReady: quizRes.ok
          });

          // Invalidate course queries and refresh router cache
          void queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] });
          void queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", chapterId] });
          router.refresh();

          // Return to the course workspace as soon as the chapter is ready.
          setTimeout(() => {
            if (mounted) {
              router.replace(`/teacher/courses/${courseId}?chapter=${chapterId}`);
            }
          }, 1200);
        } else {
          setAvailability({ summaryReady: false, quizReady: false });
        }

        if (payload.status !== "PROCESSING" && intervalRef) {
          clearInterval(intervalRef);
        }
      } catch {
        if (mounted) {
          setError("Failed to load processing status");
          setLoading(false);
        }
      }
    }

    void fetchStatusAndAvailability();
    intervalRef = setInterval(fetchStatusAndAvailability, 2500);

    return () => {
      mounted = false;
      if (intervalRef) {
        clearInterval(intervalRef);
      }
    };
  }, [chapterId, courseId]);

  const progress = useMemo(() => {
    if (!chapter) {
      return 10;
    }
    if (chapter.status === "COMPLETED") {
      return 100;
    }
    if (chapter.status === "FAILED") {
      return 45;
    }
    return 75;
  }, [chapter]);

  const isFailed = chapter?.status === "FAILED";
  const canOpenAiPanel = chapter?.status === "COMPLETED";

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest animate-fade-in">
        <Link href="/teacher/courses" className="text-muted-foreground hover:text-primary transition-colors">
          Courses
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <Link href={`/teacher/courses/${courseId}`} className="text-muted-foreground hover:text-primary transition-colors">
          Detail
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <span className="text-primary tracking-tight">Progress</span>
      </div>

      <section className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <h1 className="text-4xl font-bold tracking-tighter text-foreground leading-tight uppercase">
          Processing: <span className="text-primary">{chapter?.title ?? "Loading..."}</span>
        </h1>
        <p className="mt-2 text-lg text-muted-foreground font-medium leading-relaxed max-w-2xl">
          We are preparing the chapter workspace. Once analysis is complete, you will return to the course page to generate and review resources.
        </p>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="rounded-xl border border-border bg-white p-8 shadow-sm">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-1">Status</p>
                <h3 className="text-sm font-bold text-foreground uppercase tracking-tight leading-none">AI Analysis Progress</h3>
                <p className="text-[10px] text-muted-foreground font-medium mt-1">Updates every 2.5 seconds</p>
              </div>
              <p className="text-6xl font-bold tracking-tighter text-primary leading-none">{progress}%</p>
            </div>

            <div className="relative h-4 w-full rounded-full bg-slate-50 overflow-hidden mb-8 border border-border/20">
              <div
                className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${isFailed ? "bg-destructive shadow-lg shadow-destructive/20" : "bg-primary shadow-lg shadow-primary/20"
                  }`}
                style={{ width: `${progress}%` }}
              />
              <div className="absolute top-0 left-0 h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>

            <div className="mb-8 p-6 rounded-xl bg-background border border-border/60">
              {loading ? (
                <div className="flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] animate-pulse">
                  <div className="h-4 w-4 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                  Connecting...
                </div>
              ) : error ? (
                <div className="flex items-center gap-3 text-[10px] font-bold text-destructive uppercase tracking-[0.2em]">
                  <CircleAlert className="h-5 w-5" />
                  Communication error: {error}
                </div>
              ) : chapter?.status === "PROCESSING" ? (
                <div className="flex items-center gap-3 text-[10px] font-bold text-primary uppercase tracking-[0.3em] leading-relaxed">
                  <div className="h-4 w-4 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                  Analyzing content. Please stay on this page.
                </div>
              ) : chapter?.status === "COMPLETED" ? (
                <div className="flex items-center gap-3 text-[10px] font-bold text-primary uppercase tracking-[0.2em]">
                  <div className="h-5 w-5 bg-primary rounded-full flex items-center justify-center">
                    <CheckCircle2 className="h-3 w-3 text-white" />
                  </div>
                  Analysis complete. Returning to your chapter workspace...
                </div>
              ) : (
                <div className="flex items-center gap-3 text-[10px] font-bold text-destructive uppercase tracking-[0.2em]">
                  <div className="h-5 w-5 bg-destructive rounded-full flex items-center justify-center">
                    <CircleAlert className="h-3 w-3 text-white" />
                  </div>
                  Analysis failed. Please try again.
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-border/40">
              <Step label="Source Content Uploaded" done={!!chapter && chapter.status !== "FAILED"} active={false} />
              <Step label="Running AI Analysis" done={chapter?.status === "COMPLETED"} active={chapter?.status === "PROCESSING"} />
              <Step label="Final Verification" done={chapter?.status === "COMPLETED"} active={chapter?.status === "FAILED"} />
            </div>

            <div className="mt-12 flex items-center justify-end gap-3 pt-6 border-t border-border/40">
              <Link
                href={`/teacher/courses/${courseId}`}
                className="rounded-xl px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                Go Back
              </Link>
              <Link
                href={`/teacher/courses/${courseId}?chapter=${chapterId}`}
                aria-disabled={!canOpenAiPanel}
                className={`inline-flex items-center gap-3 rounded-xl px-10 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-sm transition-all active:scale-[0.98] ${canOpenAiPanel
                  ? "bg-primary hover:opacity-90"
                  : "pointer-events-none bg-slate-200 opacity-50"
                  }`}
              >
                Open Chapter Workspace
                <Sparkles className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <aside className="space-y-6 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-6">Chapter Features</p>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-border/40">
                <span className="text-[11px] font-bold text-foreground uppercase tracking-tight">Chapter Summary</span>
                <AvailabilityPill
                  ready={availability.summaryReady}
                  failed={isFailed}
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-border/40">
                <span className="text-[11px] font-bold text-foreground uppercase tracking-tight">Quiz Content</span>
                <AvailabilityPill ready={availability.quizReady} failed={isFailed} />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-primary/20 bg-primary/5 p-6 flex items-start gap-4">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-1">AI Status</p>
              <p className="text-[11px] font-medium text-primary/70 leading-relaxed italic">
                Resource generation unlocks as soon as this chapter reaches 100%.
              </p>
            </div>
          </section>
        </aside>
      </section>
    </div>
  );
}

function Step({ label, done, active }: { label: string; done: boolean; active: boolean | undefined }) {
  if (done) {
    return (
      <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight text-primary">
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
          <CheckCircle2 className="h-3 w-3" />
        </div>
        {label}
      </div>
    );
  }
  if (active) {
    return (
      <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight text-foreground">
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white border border-border">
          <Loader2 className="h-3 w-3 animate-spin text-primary" />
        </div>
        {label}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white border border-border">
        <Circle className="h-2 w-2 text-border" />
      </div>
      {label}
    </div>
  );
}

function AvailabilityPill({ ready, failed }: { ready: boolean; failed: boolean }) {
  if (failed) {
    return <span className="rounded-full bg-destructive/10 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-destructive border border-destructive/20 shadow-sm">Locked</span>;
  }
  if (ready) {
    return <span className="rounded-full bg-primary/10 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-primary border border-primary/20 shadow-sm">Ready</span>;
  }
  return <span className="rounded-full bg-slate-100 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground border border-border">Pending</span>;
}
