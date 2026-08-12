"use client";

import {
  Bot,
  CheckCircle2,
  ChevronRight,
  Circle,
  Copy,
  Eye,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

type ChapterItem = {
  id: string;
  title: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
  updatedAt: string;
  fileType: string;
  isPublished: boolean;
  shareId: string | null;
  resources: Record<PackageResource, boolean>;
};

type CourseResponse = {
  course: {
    id: string;
    name: string;
    semesterName: string;
    teacherName: string;
    status: "ACTIVE";
    code: string;
  };
  stats: {
    totalChapters: number;
    aiProcessed: number;
    pendingDrafts: number;
  };
  chapters: ChapterItem[];
};

type SummaryPayload = {
  overview: string;
  key_concepts: Array<{ term: string; explanation: string }>;
  important_points: string[];
  definitions: Array<{ term: string; definition: string }>;
};

type SummaryResponse = {
  chapterId: string;
  summary: SummaryPayload;
  metadata?: {
    modelUsed?: string;
    tokenUsage?: number;
    generationMs?: number;
  };
  updatedAt?: string;
  regeneratedAt?: string;
};

type QuizPayload = {
  title: string;
  questions: Array<{
    id: string;
    type: "mcq";
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
};

type QuizResponse = {
  chapterId: string;
  quiz: QuizPayload;
  metadata?: {
    modelUsed?: string;
    tokenUsage?: number;
    generationMs?: number;
  };
  updatedAt?: string;
  regeneratedAt?: string;
};

type LoadState<T> = {
  loading: boolean;
  data: T | null;
  error: string;
  notFound: boolean;
  errorType: "provider_unavailable" | "bridge_error" | "generic" | null;
};

type ToastState = {
  type: "success" | "error";
  message: string;
};

type PackageResource = "summary" | "quiz" | "mindmap" | "videos";

type PackageSelection = Record<PackageResource, boolean>;

type ShareResponse = {
  chapterId: string;
  shareId: string;
  isActive: boolean;
  createdAt: string;
};

function initialLoadState<T>(): LoadState<T> {
  return {
    loading: false,
    data: null,
    error: "",
    notFound: false,
    errorType: null
  };
}

type ErrorPayload = { error?: string } | null;

function extractErrorMessage(body: ErrorPayload, fallback: string): string {
  return body?.error?.trim() ? body.error : fallback;
}

function getAiErrorType(status: number): LoadState<unknown>["errorType"] {
  if (status === 429 || status === 503) return "provider_unavailable";
  if (status === 502) return "bridge_error";
  return "generic";
}

function normalizeAiActionError(status: number, fallbackMessage: string): string {
  if (status === 404) {
    return "AI content is not generated yet for this chapter.";
  }
  if (status === 429 || status === 503) {
    return "AI provider is temporarily unavailable or quota-limited. Retry shortly.";
  }
  if (status === 502) {
    return "AI bridge error between services. Retry shortly.";
  }
  return fallbackMessage;
}

async function fetchCourseDetail(courseId: string): Promise<CourseResponse> {
  const response = await fetch(`/api/teacher/courses/${courseId}`, {
    method: "GET",
    cache: "no-store"
  });
  const payload = (await response.json().catch(() => null)) as CourseResponse | ErrorPayload;
  if (!response.ok || !payload || !("course" in payload)) {
    throw new Error(extractErrorMessage(payload as ErrorPayload, "Failed to load course"));
  }
  return payload;
}

async function fetchSummaryState(chapterId: string): Promise<LoadState<SummaryResponse>> {
  const response = await fetch(`/api/teacher/chapters/${chapterId}/summary`, { cache: "no-store" });
  const body = (await response.json().catch(() => null)) as SummaryResponse | ErrorPayload;
  if (response.ok && body && "summary" in body) {
    return { loading: false, data: body, error: "", notFound: false, errorType: null };
  }
  if (response.status === 404) {
    return { loading: false, data: null, error: "", notFound: true, errorType: null };
  }
  return {
    loading: false,
    data: null,
    error: extractErrorMessage(body as ErrorPayload, "Failed to load summary"),
    notFound: false,
    errorType: getAiErrorType(response.status)
  };
}

async function fetchQuizState(chapterId: string): Promise<LoadState<QuizResponse>> {
  const response = await fetch(`/api/teacher/chapters/${chapterId}/quiz`, { cache: "no-store" });
  const body = (await response.json().catch(() => null)) as QuizResponse | ErrorPayload;
  if (response.ok && body && "quiz" in body) {
    return { loading: false, data: body, error: "", notFound: false, errorType: null };
  }
  if (response.status === 404) {
    return { loading: false, data: null, error: "", notFound: true, errorType: null };
  }
  return {
    loading: false,
    data: null,
    error: extractErrorMessage(body as ErrorPayload, "Failed to load quiz"),
    notFound: false,
    errorType: getAiErrorType(response.status)
  };
}

async function fetchArtifactState(chapterId: string, artifact: "mindmap" | "videos"): Promise<LoadState<unknown>> {
  const response = await fetch(`/api/teacher/chapters/${chapterId}/${artifact}`, { cache: "no-store" });
  const body = (await response.json().catch(() => null)) as Record<string, unknown> | ErrorPayload;
  const expectedKey = artifact === "mindmap" ? "mindMap" : "recommendations";
  if (response.ok && body && expectedKey in body) {
    return { loading: false, data: body, error: "", notFound: false, errorType: null };
  }
  if (response.status === 404) {
    return { loading: false, data: null, error: "", notFound: true, errorType: null };
  }
  return {
    loading: false,
    data: null,
    error: extractErrorMessage(body as ErrorPayload, `Failed to load ${artifact}`),
    notFound: false,
    errorType: getAiErrorType(response.status)
  };
}

export default function TeacherCourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const courseId = params?.id ?? "";
  const chapterFromQuery = searchParams.get("chapter") ?? "";

  const [selectedChapterId, setSelectedChapterId] = useState<string>("");
  const [previewChapterId, setPreviewChapterId] = useState<string>("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<"summary" | "quiz">("summary");
  const [activeTab, setActiveTab] = useState<"summary" | "quiz">("summary");
  const [summaryActionLoading, setSummaryActionLoading] = useState(false);
  const [quizActionLoading, setQuizActionLoading] = useState(false);
  const [packageSelection, setPackageSelection] = useState<PackageSelection>({
    summary: true,
    quiz: true,
    mindmap: true,
    videos: true
  });
  const [packageGenerating, setPackageGenerating] = useState(false);
  const [generatingResource, setGeneratingResource] = useState<PackageResource | null>(null);
  const [whatsappGroupInviteUrl, setWhatsappGroupInviteUrl] = useState("");
  const [shareLoading, setShareLoading] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [deletingChapterId, setDeletingChapterId] = useState("");
  const [renamingChapterId, setRenamingChapterId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [renameTarget, setRenameTarget] = useState<{ id: string; currentTitle: string } | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [quizQuestionCount, setQuizQuestionCount] = useState(5);
  const [quizDifficulty, setQuizDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [courseDeleteConfirmOpen, setCourseDeleteConfirmOpen] = useState(false);
  const [courseDeleteInput, setCourseDeleteInput] = useState("");
  const [deletingCourse, setDeletingCourse] = useState(false);

  const courseQuery = useQuery({
    queryKey: ["teacher", "course", courseId],
    queryFn: () => fetchCourseDetail(courseId),
    enabled: Boolean(courseId),
    refetchInterval: (query) => {
      const chapters = query.state.data?.chapters ?? [];
      return chapters.some((c: any) => c.status === "PROCESSING") ? 5000 : false;
    }
  });

  const view = courseQuery.data ?? null;
  const loading = courseQuery.isLoading;
  const error = courseQuery.error instanceof Error ? courseQuery.error.message : "";
  const chapters = view?.chapters ?? [];

  useEffect(() => {
    if (!chapters.length) {
      setSelectedChapterId("");
      return;
    }
    if (chapterFromQuery && chapters.some((chapter) => chapter.id === chapterFromQuery)) {
      setSelectedChapterId(chapterFromQuery);
      return;
    }
    setSelectedChapterId((current) => {
      if (current && chapters.some((chapter) => chapter.id === current)) {
        return current;
      }
      return chapters[0].id;
    });
  }, [chapterFromQuery, chapters]);

  const selectedChapter = useMemo(
    () => chapters.find((chapter) => chapter.id === selectedChapterId) ?? null,
    [selectedChapterId, chapters]
  );
  const previewChapter = useMemo(
    () => chapters.find((chapter) => chapter.id === previewChapterId) ?? null,
    [previewChapterId, chapters]
  );

  const summaryQuery = useQuery({
    queryKey: ["teacher", "chapter", selectedChapterId, "summary"],
    queryFn: () => fetchSummaryState(selectedChapterId),
    enabled: Boolean(selectedChapterId && selectedChapter?.status === "COMPLETED")
  });

  const quizQuery = useQuery({
    queryKey: ["teacher", "chapter", selectedChapterId, "quiz"],
    queryFn: () => fetchQuizState(selectedChapterId),
    enabled: Boolean(selectedChapterId && selectedChapter?.status === "COMPLETED")
  });

  const mindMapQuery = useQuery({
    queryKey: ["teacher", "chapter", selectedChapterId, "mindmap"],
    queryFn: () => fetchArtifactState(selectedChapterId, "mindmap"),
    enabled: Boolean(selectedChapterId && selectedChapter?.status === "COMPLETED")
  });

  const videosQuery = useQuery({
    queryKey: ["teacher", "chapter", selectedChapterId, "videos"],
    queryFn: () => fetchArtifactState(selectedChapterId, "videos"),
    enabled: Boolean(selectedChapterId && selectedChapter?.status === "COMPLETED")
  });

  const summaryState =
    !selectedChapterId || selectedChapter?.status !== "COMPLETED"
      ? initialLoadState<SummaryResponse>()
      : summaryQuery.isLoading
        ? { loading: true, data: null, error: "", notFound: false, errorType: null }
        : (summaryQuery.data ?? initialLoadState<SummaryResponse>());

  const quizState =
    !selectedChapterId || selectedChapter?.status !== "COMPLETED"
      ? initialLoadState<QuizResponse>()
      : quizQuery.isLoading
        ? { loading: true, data: null, error: "", notFound: false, errorType: null }
        : (quizQuery.data ?? initialLoadState<QuizResponse>());

  const mindMapState =
    !selectedChapterId || selectedChapter?.status !== "COMPLETED"
      ? initialLoadState<unknown>()
      : mindMapQuery.isLoading
        ? { loading: true, data: null, error: "", notFound: false, errorType: null }
        : (mindMapQuery.data ?? initialLoadState<unknown>());

  const videosState =
    !selectedChapterId || selectedChapter?.status !== "COMPLETED"
      ? initialLoadState<unknown>()
      : videosQuery.isLoading
        ? { loading: true, data: null, error: "", notFound: false, errorType: null }
        : (videosQuery.data ?? initialLoadState<unknown>());

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timeout);
  }, [toast]);

  async function onGenerateSummary(force: boolean) {
    if (!selectedChapter) {
      return;
    }
    setActionError("");
    setActionSuccess("");
    setSummaryActionLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${selectedChapter.id}/summary/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ force }),
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as SummaryResponse | { error?: string } | null;
      if (!response.ok || !body || !("summary" in body)) {
        const raw = (body as { error?: string } | null)?.error ?? "Failed to generate summary";
        setActionError(normalizeAiActionError(response.status, raw));
        return;
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, "summary"] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] })
      ]);
      setActionSuccess(force ? "Summary regenerated successfully." : "Summary generated successfully.");
      setActiveTab("summary");
    } finally {
      setSummaryActionLoading(false);
    }
  }

  async function onGenerateQuiz(force: boolean) {
    if (!selectedChapter) {
      return;
    }
    setActionError("");
    setActionSuccess("");
    setQuizActionLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${selectedChapter.id}/quiz/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          force,
          questionCount: quizQuestionCount,
          difficulty: quizDifficulty
        }),
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as QuizResponse | { error?: string } | null;
      if (!response.ok || !body || !("quiz" in body)) {
        const raw = (body as { error?: string } | null)?.error ?? "Failed to generate quiz";
        setActionError(normalizeAiActionError(response.status, raw));
        return;
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, "quiz"] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] })
      ]);
      setActionSuccess(force ? "Quiz regenerated successfully." : "Quiz generated successfully.");
      setActiveTab("quiz");
    } finally {
      setQuizActionLoading(false);
    }
  }

  async function generatePackageResource(resource: PackageResource) {
    if (!selectedChapter) {
      throw new Error("Select a chapter first");
    }

    const endpointByResource: Record<PackageResource, string> = {
      summary: "summary/generate",
      quiz: "quiz/generate",
      mindmap: "mindmap/generate",
      videos: "videos/generate"
    };

    const body =
      resource === "quiz"
        ? { force: false, questionCount: quizQuestionCount, difficulty: quizDifficulty }
        : { force: false };

    const response = await fetch(
      `/api/teacher/chapters/${selectedChapter.id}/${endpointByResource[resource]}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store"
      }
    );
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      throw new Error(normalizeAiActionError(response.status, payload?.error ?? `Failed to generate ${resource}`));
    }
  }

  async function onGenerateSelectedPackage() {
    if (!selectedChapter) {
      setToast({ type: "error", message: "Select a chapter first." });
      return;
    }
    if (!chapterReadyForAi) {
      setToast({ type: "error", message: "Chapter must finish processing before generation." });
      return;
    }

    const selected = (Object.keys(packageSelection) as PackageResource[]).filter(
      (resource) => packageSelection[resource]
    );

    if (!selected.length) {
      setToast({ type: "error", message: "Choose at least one resource to generate." });
      return;
    }

    setActionError("");
    setActionSuccess("");
    setPackageGenerating(true);
    try {
      const generated: string[] = [];
      const skipped: string[] = [];

      for (const resource of selected) {
        if (packageStates[resource].data) {
          skipped.push(resource);
          continue;
        }
        setGeneratingResource(resource);
        await generatePackageResource(resource);
        generated.push(resource);
        await queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, resource] });
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, "summary"] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, "quiz"] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, "mindmap"] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", selectedChapter.id, "videos"] })
      ]);

      const generatedLabel = generated.length ? generated.join(", ") : "no new resources";
      const skippedLabel = skipped.length ? ` Ready items skipped: ${skipped.join(", ")}.` : "";
      setActionSuccess(`Generated ${generatedLabel}.${skippedLabel}`);
      setToast({ type: "success", message: "Learning package updated." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate learning package";
      setActionError(message);
      setToast({ type: "error", message });
    } finally {
      setGeneratingResource(null);
      setPackageGenerating(false);
    }
  }

  async function onShareToClass() {
    if (!selectedChapter || !view) return;
    setActionError("");
    setActionSuccess("");
    setShareLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${selectedChapter.id}/share`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ whatsappGroupInviteUrl }),
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as ShareResponse | { error?: string } | null;
      if (!response.ok || !body || !("shareId" in body)) {
        throw new Error((body as { error?: string } | null)?.error ?? "Failed to create share link");
      }

      const workspaceLink = `${window.location.origin}/share/chapter/${body.shareId}`;
      setShareLink(workspaceLink);
      await queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] });
      const message = [
        `📘 New Chapter Resources Available - ${selectedChapter.title}`,
        "",
        "The original lecture document and AI-generated learning resources are now available on UniMind.",
        "",
        "Included:",
        "• Original chapter PDF",
        "• Structured summary",
        "• Practice quiz",
        "• Interactive mind map",
        "• Recommended learning videos",
        "",
        "Access here:",
        workspaceLink,
        "",
        `Prepared by: ${view.course.teacherName}`
      ].join("\n");
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      setActionSuccess("Share link created and WhatsApp opened.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to share chapter";
      setActionError(message);
      setToast({ type: "error", message });
    } finally {
      setShareLoading(false);
    }
  }

  async function onDeleteFailedChapter(chapterId: string) {
    setActionError("");
    setActionSuccess("");
    setDeletingChapterId(chapterId);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}`, {
        method: "DELETE",
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
      if (!response.ok) {
        setActionError(body?.error ?? "Failed to delete chapter");
        setToast({ type: "error", message: body?.error ?? "Failed to delete chapter" });
        return;
      }
      if (selectedChapterId === chapterId) {
        setSelectedChapterId("");
      }
      setActionSuccess(body?.message ?? "Chapter deleted.");
      setToast({ type: "success", message: body?.message ?? "Chapter deleted." });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", chapterId, "summary"] }),
        queryClient.invalidateQueries({ queryKey: ["teacher", "chapter", chapterId, "quiz"] })
      ]);
    } finally {
      setDeletingChapterId("");
      setDeleteTarget(null);
    }
  }

  async function onRenameChapter() {
    if (!renameTarget) return;
    const title = renameTitle.trim();
    if (title.length < 2) {
      setToast({ type: "error", message: "Chapter title must be at least 2 characters." });
      return;
    }
    setRenamingChapterId(renameTarget.id);
    try {
      const response = await fetch(`/api/teacher/chapters/${renameTarget.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title }),
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as { error?: string; title?: string } | null;
      if (!response.ok) {
        setToast({ type: "error", message: body?.error ?? "Failed to update chapter title" });
        return;
      }
      setToast({ type: "success", message: "Chapter title updated." });
      setRenameTarget(null);
      setRenameTitle("");
      await queryClient.invalidateQueries({ queryKey: ["teacher", "course", courseId] });
    } finally {
      setRenamingChapterId("");
    }
  }

  async function onDeleteCourse() {
    if (!courseId) {
      return;
    }
    if (!view) {
      setToast({ type: "error", message: "Course data is not loaded yet." });
      return;
    }

    if (courseDeleteInput.trim() !== view.course.name) {
      setToast({ type: "error", message: "Type the exact course name to confirm deletion." });
      return;
    }

    setActionError("");
    setActionSuccess("");
    setDeletingCourse(true);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}`, {
        method: "DELETE",
        cache: "no-store"
      });
      const body = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
      if (!response.ok) {
        const message = body?.error ?? "Failed to delete course";
        setActionError(message);
        setToast({ type: "error", message });
        return;
      }
      setToast({ type: "success", message: body?.message ?? "Course deleted successfully." });
      router.push("/teacher/courses");
      router.refresh();
    } finally {
      setDeletingCourse(false);
      setCourseDeleteConfirmOpen(false);
      setCourseDeleteInput("");
    }
  }

  const chapterReadyForAi = selectedChapter?.status === "COMPLETED";
  const packageStates: Record<PackageResource, LoadState<unknown>> = {
    summary: summaryState,
    quiz: quizState,
    mindmap: mindMapState,
    videos: videosState
  };
  const allPackageReady = Object.values(packageStates).every((state) => Boolean(state.data));
  const selectedResourceCount = Object.values(packageSelection).filter(Boolean).length;

  if (loading && !view) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/30" />
        <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/30" />
      </div>
    );
  }

  if (!view) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error || "Course not found"}
        </div>
        <Link
          href="/teacher/courses"
          className="inline-flex items-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/60"
        >
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest animate-fade-in">
        <Link href="/teacher/courses" className="text-muted-foreground hover:text-primary transition-colors">
          Courses
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <span className="text-primary tracking-tight">{view.course.name}</span>
      </div>

      <section className="relative overflow-hidden rounded-xl border border-border bg-background p-8 shadow-sm animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground lg:text-4xl">{view.course.name}</h1>
            </div>
            <p className="text-lg text-muted-foreground font-medium">
              {view.course.semesterName} <span className="mx-2 text-muted">•</span> <span className="text-primary font-bold uppercase tracking-tighter">{view.course.code}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/teacher/courses/${courseId}/upload`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
            >
              <Upload className="h-4 w-4" />
              Upload Chapter
            </Link>
          </div>
        </div>
      </section>

      {toast ? (
        <div className="fixed right-5 top-5 z-50">
          <div
            className={`rounded-xl border px-4 py-3 text-[11px] font-bold uppercase tracking-tight shadow-sm animate-fade-in ${toast.type === "success"
              ? "border-primary/20 bg-white text-primary"
              : "border-destructive/20 bg-white text-destructive"
              }`}
          >
            {toast.message}
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-[11px] font-bold uppercase tracking-tight text-destructive">{error}</div>
      ) : null}
      {actionError ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-[11px] font-bold uppercase tracking-tight text-destructive">{actionError}</div>
      ) : null}
      {actionSuccess ? (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-[11px] font-bold uppercase tracking-tight text-primary">{actionSuccess}</div>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          <div className="space-y-5 rounded-xl border border-border bg-background p-8 shadow-sm">
            <div className="mb-4 flex items-center justify-between px-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">Course Chapters</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Select a chapter to review resources, generate packages, and publish to students.
                </p>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {view.chapters.length} chapters
              </div>
            </div>

            {loading ? (
              [1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted/50" />)
            ) : (
              <div className="space-y-3">
                {view.chapters.map((chapter) => {
                  const isSelected = chapter.id === selectedChapterId;
                  return (
                    <article
                      key={chapter.id}
                      onClick={() => {
                        setSelectedChapterId(chapter.id);
                      }}
                      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${isSelected
                        ? "cursor-pointer border-primary/30 bg-primary/5 shadow-md ring-1 ring-primary/10"
                        : "cursor-pointer border-border bg-background hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"
                        }`}
                    >
                      <div className="grid gap-5 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div className="flex min-w-0 gap-4">
                          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-black ${isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            }`}>
                            {String(view.chapters.length - view.chapters.findIndex((item) => item.id === chapter.id)).padStart(2, "0")}
                          </div>
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/teacher/courses/${courseId}/chapters/${chapter.id}`}
                              onClick={() => setSelectedChapterId(chapter.id)}
                              className={`block text-left text-lg font-semibold tracking-tight transition-colors ${isSelected ? "text-primary" : "text-foreground group-hover:text-primary/70"
                                }`}
                            >
                              {chapter.title}
                            </Link>
                            <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <div className="h-1 w-1 rounded-full bg-border" />
                                {chapter.fileType}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <div className="h-1 w-1 rounded-full bg-border" />
                                {new Date(chapter.updatedAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {(Object.keys(chapter.resources) as PackageResource[]).map((resource) => (
                                <ResourceChip key={resource} resource={resource} ready={chapter.resources[resource]} />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-start gap-3 lg:items-end">
                          <ChapterWorkflowPill chapter={chapter} />

                          <div className="flex items-center ml-2 border-l border-border pl-2 gap-1 group-hover:opacity-100 transition-opacity">
                            <Link
                              href={`/teacher/courses/${courseId}/chapters/${chapter.id}`}
                              className="rounded-xl border border-border bg-background px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-foreground transition-colors hover:bg-muted"
                            >
                              Open
                            </Link>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setDeleteTarget({ id: chapter.id, title: chapter.title });
                              }}
                              disabled={deletingChapterId === chapter.id}
                              className={`rounded-xl p-2 transition-colors ${chapter.status === "FAILED"
                                ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                                : "text-muted-foreground hover:bg-muted hover:text-destructive"
                                }`}
                            >
                              {deletingChapterId === chapter.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setRenameTarget({ id: chapter.id, currentTitle: chapter.title });
                                setRenameTitle(chapter.title);
                              }}
                              className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}

                <Link
                  href={`/teacher/courses/${courseId}/upload`}
                  className="group relative flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/20 px-6 py-12 text-center shadow-sm transition-all hover:border-primary/20 hover:bg-primary/5"
                >
                  <div className="group mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-background text-primary shadow-sm">
                    <Plus className="h-8 w-8 transition-transform group-hover:rotate-90" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-foreground">Drop lecture slides, PDFs, or notes here</h3>
                  <p className="mt-2 max-w-md text-sm font-medium leading-relaxed text-muted-foreground">
                    UniMind will process the chapter, then help generate summaries, quizzes, mind maps, videos, and a shareable student workspace.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {["PDF", "PPTX", "DOCX", "TXT"].map((item) => (
                      <span key={item} className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-bold text-muted-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                </Link>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setCourseDeleteConfirmOpen(true)}
                    className="text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
                  >
                    Course settings and deletion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Learning Package</p>
                <h3 className="mt-1 text-xl font-bold tracking-tight text-foreground">Generate selected resources</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Choose what this chapter needs, then generate without leaving the course page.
                </p>
              </div>
              <div className="rounded-xl bg-primary/10 p-2 text-primary">
                <Bot className="h-5 w-5" />
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Selected chapter</p>
              {selectedChapter ? (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-bold leading-tight text-foreground">{selectedChapter.title}</p>
                  <StatusPill status={selectedChapter.status} />
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground italic">Select a chapter from the list.</p>
              )}
            </div>

            {!chapterReadyForAi ? (
              <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs font-medium leading-relaxed text-amber-800">
                Generation is available once the selected chapter has finished processing.
              </div>
            ) : null}

            <div className="space-y-2">
              {(Object.keys(packageSelection) as PackageResource[]).map((resource) => (
                <PackageResourceRow
                  key={resource}
                  resource={resource}
                  checked={packageSelection[resource]}
                  state={packageStates[resource]}
                  isGenerating={generatingResource === resource}
                  onToggle={() => {
                    setPackageSelection((current) => ({
                      ...current,
                      [resource]: !current[resource]
                    }));
                  }
                  }
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="ml-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Quiz length</p>
                <select
                  value={quizQuestionCount}
                  onChange={(event) => setQuizQuestionCount(Number(event.target.value))}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-[10px] font-bold uppercase tracking-tight text-foreground outline-none focus:ring-2 focus:ring-primary/10"
                >
                  {[5, 8, 10].map((value) => (
                    <option key={value} value={value}>
                      {value} Questions
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <p className="ml-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Difficulty</p>
                <select
                  value={quizDifficulty}
                  onChange={(event) => setQuizDifficulty(event.target.value as "easy" | "medium" | "hard")}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-[10px] font-bold uppercase tracking-tight text-foreground outline-none focus:ring-2 focus:ring-primary/10"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={!chapterReadyForAi || packageGenerating || selectedResourceCount === 0}
              onClick={() => void onGenerateSelectedPackage()}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
            >
              {packageGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {packageGenerating ? "Generating..." : `Generate ${selectedResourceCount} Selected`}
            </button>
          </section>

          <section className="rounded-xl border border-primary/10 bg-primary/5 p-6 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Class Distribution</p>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-foreground">Share package</h3>
            <p className="mt-1 text-xs leading-5 text-primary/75">
              Share is enabled when summary, quiz, mind map, and videos are ready.
            </p>
            <input
              value={whatsappGroupInviteUrl}
              onChange={(event) => setWhatsappGroupInviteUrl(event.target.value)}
              placeholder="Optional WhatsApp group invite link"
              className="mt-4 h-11 w-full rounded-xl border border-primary/15 bg-white px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={!selectedChapter || !allPackageReady || shareLoading}
                onClick={() => void onShareToClass()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
              >
                {shareLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                Share To Class
              </button>
              {shareLink ? (
                <button
                  type="button"
                  onClick={() => void navigator.clipboard.writeText(shareLink)}
                  className="rounded-xl border border-primary/20 bg-white p-3 text-primary transition-colors hover:bg-primary/5"
                  title="Copy share link"
                >
                  <Copy className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </section>
        </aside>
      </section>

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-md animate-fade-in px-4">
          <div className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background shadow-sm animate-scale-in">
            <div className="p-10 pb-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-destructive mb-2">Delete Action</p>
              <h2 className="text-2xl font-bold tracking-tighter text-foreground uppercase">Delete Chapter</h2>
              <p className="mt-4 text-sm font-medium text-muted-foreground leading-relaxed">
                Are you sure you want to delete <span className="font-bold text-foreground">{deleteTarget.title}</span>?
              </p>
              <div className="mt-8 rounded-xl bg-destructive/5 border border-destructive/10 p-5 text-[10px] font-bold text-destructive leading-relaxed uppercase tracking-widest italic">
                This will permanently delete the chapter and all related AI data.
              </div>
            </div>
            <div className="flex gap-3 bg-muted/40 p-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onDeleteFailedChapter(deleteTarget.id)}
                disabled={deletingChapterId === deleteTarget.id}
                className="flex-1 rounded-xl bg-destructive px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-destructive-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
              >
                {deletingChapterId === deleteTarget.id ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {courseDeleteConfirmOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-background shadow-sm">
            <div className="p-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-destructive mb-2">Final Confirmation</p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Delete Course</h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                To confirm, type <span className="font-semibold text-foreground">{view.course.name}</span> below.
              </p>
              <input
                value={courseDeleteInput}
                onChange={(event) => setCourseDeleteInput(event.target.value)}
                placeholder={view.course.name}
                className="mt-4 w-full rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-foreground outline-none focus:border-destructive/40 focus:ring-2 focus:ring-destructive/10"
              />
              <p className="mt-3 text-[11px] text-destructive">
                This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3 bg-muted/40 p-5">
              <button
                type="button"
                onClick={() => {
                  setCourseDeleteConfirmOpen(false);
                  setCourseDeleteInput("");
                }}
                className="flex-1 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-background hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void onDeleteCourse()}
                disabled={deletingCourse}
                className="flex-1 rounded-lg bg-destructive px-4 py-2 text-xs font-semibold text-destructive-foreground disabled:opacity-50"
              >
                {deletingCourse ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {renameTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-background shadow-sm animate-scale-in">
            <div className="p-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-2">Edit Info</p>
              <h2 className="text-2xl font-bold tracking-tighter text-foreground uppercase">Edit Chapter Title</h2>
              <p className="mt-4 text-sm font-medium text-muted-foreground leading-relaxed">Enter a new name for this chapter.</p>
              <div className="group mt-8 flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-1 transition-all focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10">
                <input
                  value={renameTitle}
                  onChange={(event) => setRenameTitle(event.target.value)}
                  className="w-full bg-transparent px-4 py-3 text-sm font-bold text-foreground placeholder:text-muted-foreground outline-none uppercase"
                  placeholder="Enter new chapter title..."
                />
              </div>
            </div>
            <div className="flex gap-3 bg-muted/40 p-6">
              <button
                type="button"
                onClick={() => {
                  setRenameTarget(null);
                  setRenameTitle("");
                }}
                className="flex-1 rounded-xl px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void onRenameChapter()}
                disabled={renamingChapterId === renameTarget.id}
                className="flex-1 rounded-xl bg-primary px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
              >
                {renamingChapterId === renameTarget.id ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {previewOpen && previewChapter ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-foreground/40 p-4">
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl">
            <div className="flex items-start justify-between border-b border-border px-4 py-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Chapter Preview</p>
                <p className="text-lg font-semibold text-foreground">{previewChapter.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={previewChapter.status} />
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="overflow-auto px-4 py-4">
              {previewChapter.status === "PROCESSING" ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  This chapter is still processing. Open processing status for live updates.
                  <div className="mt-3">
                    <Link
                      href={`/teacher/courses/${courseId}/processing/${previewChapter.id}`}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                    >
                      Open Processing Status
                    </Link>
                  </div>
                </div>
              ) : null}

              {previewChapter.status === "FAILED" ? (
                <div className="space-y-3">
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    This chapter failed to process. You can rename, delete, or try uploading again.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRenameTarget({ id: previewChapter.id, currentTitle: previewChapter.title });
                        setRenameTitle(previewChapter.title);
                        setPreviewOpen(false);
                      }}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      Rename Chapter
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget({ id: previewChapter.id, title: previewChapter.title });
                        setPreviewOpen(false);
                      }}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Delete Chapter
                    </button>
                    <Link
                      href={`/teacher/courses/${courseId}/upload`}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Re-upload Chapter
                    </Link>
                  </div>
                </div>
              ) : null}

              {previewChapter.status === "COMPLETED" ? (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTab("summary")}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${previewTab === "summary" ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"
                        }`}
                    >
                      Summary
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab("quiz")}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${previewTab === "quiz" ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"
                        }`}
                    >
                      Quiz
                    </button>
                  </div>

                  {previewTab === "summary" ? (
                    <SummaryPanel state={summaryState} onRetry={() => void summaryQuery.refetch()} />
                  ) : (
                    <QuizPanel state={quizState} onRetry={() => void quizQuery.refetch()} />
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SummaryPanel({ state, onRetry }: { state: LoadState<SummaryResponse>; onRetry: () => void }) {
  if (state.loading) {
    return (
      <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center animate-pulse">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-emerald-600 mb-2" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Generating Summary...</p>
      </div>
    );
  }
  if (state.error) {
    const message =
      state.errorType === "provider_unavailable"
        ? "AI provider is currently unavailable or quota-limited. Please retry shortly."
        : state.errorType === "bridge_error"
          ? "AI bridge error occurred between services. Please retry."
          : state.error;
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-4 text-xs font-bold text-red-600 uppercase tracking-tight">
        <p>{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg border border-red-200 bg-background px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-700"
        >
          Retry
        </button>
      </div>
    );
  }
  if (state.notFound || !state.data) {
    return (
      <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Summary not generated yet</p>
        <p className="mt-2 text-[11px] text-muted-foreground">Use Generate Summary above to create chapter summary.</p>
      </div>
    );
  }

  return (
    <div className="max-h-[32rem] space-y-4 overflow-auto rounded-[1.5rem] border border-border bg-muted/30 p-4 scrollbar-hide">
      <MetadataBadge metadata={state.data.metadata} />

      <div className="rounded-2xl border border-border bg-background p-5 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-2">Summary Overview</p>
        <p className="text-sm font-medium leading-relaxed text-foreground">{state.data.summary.overview}</p>
      </div>

      <div className="rounded-2xl border border-border bg-background p-5 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-3">Key Taxonomy</p>
        <div className="space-y-3">
          {state.data.summary.key_concepts.map((concept) => (
            <div key={concept.term} className="rounded-xl border border-border bg-muted/40 p-3">
              <p className="mb-1 text-sm font-bold text-foreground">{concept.term}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{concept.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-background p-5 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-3">Critical Takeaways</p>
        <ul className="space-y-3">
          {state.data.summary.important_points.map((point, i) => (
            <li key={i} className="flex gap-3 text-sm font-medium text-foreground">
              <span className="flex-shrink-0 h-1.5 w-1.5 rounded-full bg-emerald-500 mt-2" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-border bg-background p-5 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-3">Glossary</p>
        <div className="space-y-3">
          {state.data.summary.definitions.map((definition) => (
            <div key={definition.term} className="flex flex-col gap-1 border-l-2 border-emerald-100 pl-3">
              <p className="text-sm font-bold text-foreground">{definition.term}</p>
              <p className="text-xs text-muted-foreground">{definition.definition}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuizPanel({ state, onRetry }: { state: LoadState<QuizResponse>; onRetry: () => void }) {
  if (state.loading) {
    return (
      <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center animate-pulse">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-emerald-600 mb-2" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Synthesizing Items...</p>
      </div>
    );
  }
  if (state.error) {
    const message =
      state.errorType === "provider_unavailable"
        ? "AI provider is currently unavailable or quota-limited. Please retry shortly."
        : state.errorType === "bridge_error"
          ? "AI bridge error occurred between services. Please retry."
          : state.error;
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-4 text-xs font-bold text-red-600 uppercase tracking-tight">
        <p>{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg border border-red-200 bg-background px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-700"
        >
          Retry
        </button>
      </div>
    );
  }
  if (state.notFound || !state.data) {
    return (
      <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Quiz not generated yet</p>
        <p className="mt-2 text-[11px] text-muted-foreground">Use Generate Quiz above to create chapter quiz.</p>
      </div>
    );
  }

  return (
    <div className="max-h-[32rem] space-y-4 overflow-auto rounded-[1.5rem] border border-border bg-muted/30 p-4 scrollbar-hide">
      <MetadataBadge metadata={state.data.metadata} />
      <div className="mb-2">
        <h4 className="text-sm font-bold text-foreground uppercase tracking-tight">{state.data.quiz.title}</h4>
        <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mt-1">AI-Generated Assessment</p>
      </div>

      {state.data.quiz.questions.map((question, index) => (
        <div key={question.id} className="rounded-2xl border border-border bg-background p-5 shadow-sm">
          <div className="flex items-start gap-3 mb-4">
            <span className="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10 text-primary text-[10px] font-bold">
              {index + 1}
            </span>
            <p className="text-sm font-bold text-foreground leading-tight">
              {question.question}
            </p>
          </div>

          <div className="space-y-2 ml-9">
            {question.options.map((option, optionIndex) => (
              <div
                key={`${question.id}-${optionIndex}`}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all ${optionIndex === question.correctIndex
                  ? "border-primary/20 bg-primary/5 text-primary font-bold"
                  : "border-border bg-muted/50 text-muted-foreground"
                  }`}
              >
                <span className="inline-block w-4 font-bold">{String.fromCharCode(65 + optionIndex)}.</span> {option}
              </div>
            ))}
          </div>

          <div className="mt-4 ml-9 p-3 rounded-xl bg-background border border-border">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">Explanation</p>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">{question.explanation}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function MetadataBadge({
  metadata
}: {
  metadata?: { modelUsed?: string; tokenUsage?: number; generationMs?: number };
}) {
  if (!metadata?.modelUsed) {
    return null;
  }

  const isFallback = metadata.modelUsed === "local-fallback";
  return (
    <div
      className={`rounded-2xl border px-4 py-3 mb-4 shadow-sm ${isFallback
        ? "border-amber-200 bg-amber-50/50 text-amber-800"
        : "border-primary/10 bg-primary/5 text-primary"
        }`}
    >
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">AI Status</p>
        <div className={`h-1.5 w-1.5 rounded-full ${isFallback ? "bg-amber-400" : "bg-primary"}`} />
      </div>
      <p className="text-[11px] font-bold leading-tight uppercase tracking-tight">
        {metadata.modelUsed}
        {metadata.tokenUsage !== undefined ? ` • ${metadata.tokenUsage} tkn` : ""}
        {metadata.generationMs !== undefined ? ` • ${metadata.generationMs}ms` : ""}
      </p>
      {isFallback ? (
        <p className="mt-1.5 text-[10px] font-medium italic opacity-70">Synthetically generated due to provider timeout.</p>
      ) : null}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="group rounded-xl border border-border bg-background p-6 shadow-sm transition-all hover:border-primary/20 hover:shadow-md">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors">{label}</p>
      <p className={`mt-2 text-4xl font-bold tracking-tight ${color}`}>{value}</p>
    </div>
  );
}

function PackageResourceRow({
  resource,
  checked,
  state,
  isGenerating,
  onToggle
}: {
  resource: PackageResource;
  checked: boolean;
  state: LoadState<unknown>;
  isGenerating: boolean;
  onToggle: () => void;
}) {
  const labelByResource: Record<PackageResource, string> = {
    summary: "Summary",
    quiz: "Quiz",
    mindmap: "Mind map",
    videos: "Videos"
  };

  const ready = Boolean(state.data);
  const failed = Boolean(state.error);
  const statusLabel = isGenerating
    ? "Generating"
    : state.loading
      ? "Checking"
      : ready
        ? "Ready"
        : failed
          ? "Issue"
          : "Not ready";

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${checked ? "border-primary/20 bg-primary/5" : "border-border bg-background hover:bg-muted/40"
        }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-transparent"
            }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
        </span>
        <span className="truncate text-sm font-bold text-foreground">{labelByResource[resource]}</span>
      </span>
      <span
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${ready
            ? "bg-primary/10 text-primary"
            : failed
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground"
          }`}
      >
        {isGenerating || state.loading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : ready ? (
          <CheckCircle2 className="h-3 w-3" />
        ) : (
          <Circle className="h-3 w-3" />
        )}
        {statusLabel}
      </span>
    </button>
  );
}

function ResourceChip({ resource, ready }: { resource: PackageResource; ready: boolean }) {
  const labelByResource: Record<PackageResource, string> = {
    summary: "Summary",
    quiz: "Quiz",
    mindmap: "Mind Map",
    videos: "Videos"
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${ready
          ? "border-primary/15 bg-primary/5 text-primary"
          : "border-border bg-background text-muted-foreground"
        }`}
    >
      {ready ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3" />}
      {labelByResource[resource]}
    </span>
  );
}

function ChapterWorkflowPill({ chapter }: { chapter: ChapterItem }) {
  const readyCount = Object.values(chapter.resources).filter(Boolean).length;
  if (chapter.status === "PROCESSING") {
    return <span className="rounded-full bg-secondary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-secondary">Processing</span>;
  }
  if (chapter.status === "FAILED") {
    return <span className="rounded-full bg-destructive/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-destructive">Needs attention</span>;
  }
  if (chapter.isPublished) {
    return <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">Published</span>;
  }
  if (readyCount === 4) {
    return <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">Ready for review</span>;
  }
  if (readyCount > 0) {
    return <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">Missing resources</span>;
  }
  return <span className="rounded-full bg-muted px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Draft</span>;
}

function StatusPill({ status }: { status: "PROCESSING" | "COMPLETED" | "FAILED" }) {
  if (status === "PROCESSING") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 border border-amber-100">
        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
        Processing
      </span>
    );
  }
  if (status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-600 border border-red-100">
        <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
        System Issue
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-primary border border-primary/20">
      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
      Synced
    </span>
  );
}
