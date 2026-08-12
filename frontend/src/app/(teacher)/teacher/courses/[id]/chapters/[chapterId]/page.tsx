"use client";

import { CheckCircle2, ChevronRight, Copy, Download, ExternalLink, Loader2, MessageCircle, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChapterMindMap } from "@/components/chapter-mind-map";

type ChapterStatus = "PROCESSING" | "COMPLETED" | "FAILED";

type ChapterItem = {
  id: string;
  title: string;
  status: ChapterStatus;
  updatedAt: string;
  fileType: string;
  fileSizeLabel: string;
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

type MindMapPayload = {
  nodes: Array<{
    id: string;
    label: string;
    type: "core" | "subconcept" | "example";
    description: string;
  }>;
  edges: Array<{
    from: string;
    to: string;
    relation: "defines" | "requires" | "part_of" | "leads_to" | "example_of";
  }>;
};

type MindMapResponse = {
  chapterId: string;
  mindMap: MindMapPayload;
  metadata?: {
    modelUsed?: string;
    tokenUsage?: number;
    generationMs?: number;
  };
  updatedAt?: string;
  regeneratedAt?: string;
};

type VideoRecommendationsPayload = {
  title: string;
  query: string;
  videos: Array<{
    videoId: string;
    title: string;
    channelTitle: string;
    description: string;
    thumbnailUrl: string;
    publishedAt: string;
    url: string;
    matchedTopic: string;
    matchReason: string;
  }>;
};

type VideoRecommendationsResponse = {
  chapterId: string;
  provider: string;
  recommendations: VideoRecommendationsPayload;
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

type PackageStepStatus = "pending" | "running" | "ready" | "failed" | "skipped";

type LearningPackageProgress = {
  chapterId: string;
  state: "idle" | "running" | "completed" | "failed";
  steps: Record<"summary" | "quiz" | "mindMap" | "videos", PackageStepStatus>;
  error?: string;
  updatedAt: string;
};

type ShareResponse = {
  chapterId: string;
  shareId: string;
  isActive: boolean;
  createdAt: string;
};

type LoadState<T> = {
  loading: boolean;
  data: T | null;
  error: string;
  notFound: boolean;
};

function initialLoadState<T>(): LoadState<T> {
  return { loading: false, data: null, error: "", notFound: false };
}

function shouldForceMindMapRegeneration(state: LoadState<MindMapResponse>) {
  if (state.data) {
    return true;
  }

  const message = state.error.toLowerCase();
  return (
    !state.notFound &&
    (message.includes("stored mind map content is invalid json") ||
      message.includes("mind map already exists") ||
      message.includes("invalid mind map"))
  );
}

function downloadBlob(filename: string, content: string, type = "application/json") {
  const blob = new Blob([content], { type });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(href);
}

function packageStepLabel(status: PackageStepStatus) {
  if (status === "ready" || status === "skipped") return "Ready";
  if (status === "running") return "Processing";
  if (status === "failed") return "Failed";
  return "Pending";
}

function PackageStepRow(props: { label: string; status: PackageStepStatus }) {
  const ready = props.status === "ready" || props.status === "skipped";
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-sm">
      <span className="font-medium text-foreground">{props.label}</span>
      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${ready ? "text-primary" : props.status === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
        {props.status === "running" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : ready ? (
          <CheckCircle2 className="h-3.5 w-3.5" />
        ) : null}
        {packageStepLabel(props.status)}
      </span>
    </div>
  );
}

function MindMapPanel(props: { mindMap: MindMapPayload }) {
  return <ChapterMindMap mindMap={props.mindMap} />;
}

function VideoRecommendationsPanel(props: { recommendations: VideoRecommendationsPayload }) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Recommended Videos</p>
        <h3 className="mt-2 text-xl font-bold tracking-tight text-foreground">{props.recommendations.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">Search basis: {props.recommendations.query}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {props.recommendations.videos.map((video) => (
          <article key={video.videoId} className="overflow-hidden rounded-2xl border border-border bg-background">
            {video.thumbnailUrl ? (
              <a href={video.url} target="_blank" rel="noreferrer" className="block">
                <img src={video.thumbnailUrl} alt={video.title} className="h-48 w-full object-cover" />
              </a>
            ) : null}
            <div className="space-y-3 p-4">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">{video.matchedTopic}</p>
                <a href={video.url} target="_blank" rel="noreferrer" className="text-base font-semibold text-foreground hover:text-primary">
                  {video.title}
                </a>
              </div>
              <p className="text-sm text-muted-foreground">{video.channelTitle}</p>
              <p className="text-sm leading-6 text-muted-foreground">{video.matchReason}</p>
              {video.description ? (
                <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{video.description}</p>
              ) : null}
              <a
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted"
              >
                Watch on YouTube
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function ChapterAiDetailPage() {
  const params = useParams<{ id: string; chapterId: string }>();
  const courseId = params?.id ?? "";
  const chapterId = params?.chapterId ?? "";

  const [course, setCourse] = useState<CourseResponse["course"] | null>(null);
  const [chapter, setChapter] = useState<ChapterItem | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [activeTab, setActiveTab] = useState<"summary" | "mindmap" | "videos" | "quiz">("summary");
  const [summaryState, setSummaryState] = useState<LoadState<SummaryResponse>>(initialLoadState());
  const [mindMapState, setMindMapState] = useState<LoadState<MindMapResponse>>(initialLoadState());
  const [videosState, setVideosState] = useState<LoadState<VideoRecommendationsResponse>>(initialLoadState());
  const [quizState, setQuizState] = useState<LoadState<QuizResponse>>(initialLoadState());
  const [summaryActionLoading, setSummaryActionLoading] = useState(false);
  const [mindMapActionLoading, setMindMapActionLoading] = useState(false);
  const [videosActionLoading, setVideosActionLoading] = useState(false);
  const [quizActionLoading, setQuizActionLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [actionErr, setActionErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<"summary" | "mindmap" | "videos" | "quiz" | null>(null);
  const [packageProgress, setPackageProgress] = useState<LearningPackageProgress | null>(null);
  const [packageLoading, setPackageLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [whatsappGroupInviteUrl, setWhatsappGroupInviteUrl] = useState("");
  const [shareLink, setShareLink] = useState("");

  const isCompleted = chapter?.status === "COMPLETED";
  const packageReady = Boolean(summaryState.data && mindMapState.data && videosState.data && quizState.data);

  async function loadCourseAndChapter() {
    if (!courseId || !chapterId) return;
    setPageLoading(true);
    setPageError("");
    const response = await fetch(`/api/teacher/courses/${courseId}`, { cache: "no-store" });
    const body = (await response.json().catch(() => null)) as CourseResponse | { error?: string } | null;
    if (!response.ok || !body || !("chapters" in body)) {
      setPageError((body as { error?: string } | null)?.error ?? "Failed to load chapter");
      setPageLoading(false);
      return;
    }
    setCourse(body.course);
    const target = body.chapters.find((item) => item.id === chapterId) ?? null;
    if (!target) {
      setPageError("Chapter not found in this course");
      setChapter(null);
      setPageLoading(false);
      return;
    }
    setChapter(target);
    setPageLoading(false);
  }

  async function loadChapterArtifacts() {
    if (!chapterId || !isCompleted) {
      setSummaryState(initialLoadState());
      setMindMapState(initialLoadState());
      setVideosState(initialLoadState());
      setQuizState(initialLoadState());
      return;
    }

    setSummaryState({ loading: true, data: null, error: "", notFound: false });
    setMindMapState({ loading: true, data: null, error: "", notFound: false });
    setVideosState({ loading: true, data: null, error: "", notFound: false });
    setQuizState({ loading: true, data: null, error: "", notFound: false });

    const [summaryRes, mindMapRes, videosRes, quizRes] = await Promise.all([
      fetch(`/api/teacher/chapters/${chapterId}/summary`, { cache: "no-store" }),
      fetch(`/api/teacher/chapters/${chapterId}/mindmap`, { cache: "no-store" }),
      fetch(`/api/teacher/chapters/${chapterId}/videos`, { cache: "no-store" }),
      fetch(`/api/teacher/chapters/${chapterId}/quiz`, { cache: "no-store" })
    ]);

    const summaryBody = (await summaryRes.json().catch(() => null)) as SummaryResponse | { error?: string } | null;
    const mindMapBody = (await mindMapRes.json().catch(() => null)) as MindMapResponse | { error?: string } | null;
    const videosBody = (await videosRes.json().catch(() => null)) as VideoRecommendationsResponse | { error?: string } | null;
    const quizBody = (await quizRes.json().catch(() => null)) as QuizResponse | { error?: string } | null;

    if (summaryRes.ok && summaryBody && "summary" in summaryBody) {
      setSummaryState({ loading: false, data: summaryBody, error: "", notFound: false });
    } else if (summaryRes.status === 404) {
      setSummaryState({ loading: false, data: null, error: "", notFound: true });
    } else {
      setSummaryState({
        loading: false,
        data: null,
        error: (summaryBody as { error?: string } | null)?.error ?? "Failed to load summary",
        notFound: false
      });
    }

    if (mindMapRes.ok && mindMapBody && "mindMap" in mindMapBody) {
      setMindMapState({ loading: false, data: mindMapBody, error: "", notFound: false });
    } else if (mindMapRes.status === 404) {
      setMindMapState({ loading: false, data: null, error: "", notFound: true });
    } else {
      setMindMapState({
        loading: false,
        data: null,
        error: (mindMapBody as { error?: string } | null)?.error ?? "Failed to load mind map",
        notFound: false
      });
    }

    if (videosRes.ok && videosBody && "recommendations" in videosBody) {
      setVideosState({ loading: false, data: videosBody, error: "", notFound: false });
    } else if (videosRes.status === 404) {
      setVideosState({ loading: false, data: null, error: "", notFound: true });
    } else {
      setVideosState({
        loading: false,
        data: null,
        error: (videosBody as { error?: string } | null)?.error ?? "Failed to load videos",
        notFound: false
      });
    }

    if (quizRes.ok && quizBody && "quiz" in quizBody) {
      setQuizState({ loading: false, data: quizBody, error: "", notFound: false });
    } else if (quizRes.status === 404) {
      setQuizState({ loading: false, data: null, error: "", notFound: true });
    } else {
      setQuizState({
        loading: false,
        data: null,
        error: (quizBody as { error?: string } | null)?.error ?? "Failed to load quiz",
        notFound: false
      });
    }
  }

  useEffect(() => {
    void loadCourseAndChapter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, chapterId]);

  useEffect(() => {
    void loadChapterArtifacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, isCompleted]);

  useEffect(() => {
    if (!chapterId || !isCompleted) return;
    let cancelled = false;

    async function loadProgress() {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/learning-package`, { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as LearningPackageProgress | null;
      if (!cancelled && response.ok && body?.steps) {
        setPackageProgress(body);
      }
    }

    void loadProgress();
    return () => {
      cancelled = true;
    };
  }, [chapterId, isCompleted]);

  useEffect(() => {
    if (!chapterId || packageProgress?.state !== "running") return;
    const timer = window.setInterval(async () => {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/learning-package`, { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as LearningPackageProgress | null;
      if (response.ok && body?.steps) {
        setPackageProgress(body);
        if (body.state === "completed") {
          await loadChapterArtifacts();
        }
      }
    }, 2500);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, packageProgress?.state]);

  async function handleDownloadSummaryPdf() {
    if (!summaryState.data || !chapter || !course) return;
    setDownloadingPdf(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 44;
      const contentWidth = pageWidth - margin * 2;
      const lineHeight = 16;
      const generatedAt = new Date().toLocaleString();
      let y = margin;

      // ── Header ──────────────────────────────────────────────
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text(chapter.title, margin, y);
      y += 28;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      const meta = `${course.name}  ·  ${course.code}  ·  ${course.semesterName}`;
      doc.text(meta, margin, y);
      y += 22;
      doc.setTextColor(0, 0, 0);

      // thin rule
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y, pageWidth - margin, y);
      y += 16;

      const summary = summaryState.data.summary;

      function addSection(title: string) {
        if (y > pageHeight - margin - 60) { doc.addPage(); y = margin; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(80, 80, 200);
        doc.text(title.toUpperCase(), margin, y);
        y += 14;
        doc.setTextColor(0, 0, 0);
      }

      function addWrappedText(text: string, fontSize = 11, indent = 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(fontSize);
        const lines = doc.splitTextToSize(text, contentWidth - indent);
        for (const line of lines) {
          if (y > pageHeight - margin - 20) { doc.addPage(); y = margin; }
          doc.text(line as string, margin + indent, y);
          y += lineHeight;
        }
      }

      // ── Overview ────────────────────────────────────────────
      addSection("Overview");
      addWrappedText(summary.overview);
      y += 10;

      // ── Key Concepts ────────────────────────────────────────
      if (summary.key_concepts.length) {
        addSection("Key Concepts");
        for (const concept of summary.key_concepts) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(11);
          if (y > pageHeight - margin - 20) { doc.addPage(); y = margin; }
          doc.text(concept.term, margin, y);
          y += lineHeight;
          addWrappedText(concept.explanation, 10, 12);
          y += 4;
        }
        y += 6;
      }

      // ── Important Points ────────────────────────────────────
      if (summary.important_points.length) {
        addSection("Important Points");
        for (const point of summary.important_points) {
          addWrappedText(`•  ${point}`, 11, 10);
        }
        y += 6;
      }

      // ── Definitions ─────────────────────────────────────────
      if (summary.definitions.length) {
        addSection("Definitions");
        for (const def of summary.definitions) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(11);
          if (y > pageHeight - margin - 20) { doc.addPage(); y = margin; }
          doc.text(def.term, margin, y);
          y += lineHeight;
          addWrappedText(def.definition, 10, 12);
          y += 4;
        }
      }

      // ── Footer on every page ─────────────────────────────────
      const totalPages = doc.getNumberOfPages();
      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(160, 160, 160);
        doc.text(`Generated ${generatedAt}`, margin, pageHeight - 24);
        doc.text(
          `${course.name}  ·  ${chapter.title}  ·  Page ${page}/${totalPages}`,
          pageWidth - margin,
          pageHeight - 24,
          { align: "right" }
        );
      }

      doc.save(`${chapter.title.replace(/[^a-z0-9]/gi, "_")}-summary.pdf`);
    } finally {
      setDownloadingPdf(false);
    }
  }

  async function generateSummary(force: boolean) {
    setActionMsg("");
    setActionErr("");
    setSummaryActionLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/summary/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ force })
      });
      const body = (await response.json().catch(() => null)) as SummaryResponse | { error?: string } | null;
      if (!response.ok || !body || !("summary" in body)) {
        setActionErr((body as { error?: string } | null)?.error ?? "Failed to generate summary");
        return;
      }
      setSummaryState({ loading: false, data: body, error: "", notFound: false });
      setActionMsg(force ? "Summary regenerated." : "Summary generated.");
    } finally {
      setSummaryActionLoading(false);
    }
  }

  async function generateMindMap(force: boolean) {
    setActionMsg("");
    setActionErr("");
    setMindMapActionLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/mindmap/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ force })
      });
      const body = (await response.json().catch(() => null)) as MindMapResponse | { error?: string } | null;
      if (!response.ok || !body || !("mindMap" in body)) {
        setActionErr((body as { error?: string } | null)?.error ?? "Failed to generate mind map");
        return;
      }
      setMindMapState({ loading: false, data: body, error: "", notFound: false });
      setActionMsg(force ? "Mind map regenerated." : "Mind map generated.");
    } finally {
      setMindMapActionLoading(false);
    }
  }

  async function generateVideos(force: boolean) {
    setActionMsg("");
    setActionErr("");
    setVideosActionLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/videos/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ force })
      });
      const body = (await response.json().catch(() => null)) as VideoRecommendationsResponse | { error?: string } | null;
      if (!response.ok || !body || !("recommendations" in body)) {
        setActionErr((body as { error?: string } | null)?.error ?? "Failed to generate videos");
        return;
      }
      setVideosState({ loading: false, data: body, error: "", notFound: false });
      setActionMsg(force ? "Videos regenerated." : "Videos generated.");
    } finally {
      setVideosActionLoading(false);
    }
  }

  async function generateQuiz(force: boolean) {
    setActionMsg("");
    setActionErr("");
    setQuizActionLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/quiz/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ force, questionCount: 5, difficulty: "medium" })
      });
      const body = (await response.json().catch(() => null)) as QuizResponse | { error?: string } | null;
      if (!response.ok || !body || !("quiz" in body)) {
        setActionErr((body as { error?: string } | null)?.error ?? "Failed to generate quiz");
        return;
      }
      setQuizState({ loading: false, data: body, error: "", notFound: false });
      setActionMsg(force ? "Quiz regenerated." : "Quiz generated.");
    } finally {
      setQuizActionLoading(false);
    }
  }

  async function deleteSummary() {
    setActionMsg("");
    setActionErr("");
    const response = await fetch(`/api/teacher/chapters/${chapterId}/summary`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
    if (!response.ok) {
      setActionErr(body?.error ?? "Failed to delete summary");
      return;
    }
    setSummaryState({ loading: false, data: null, error: "", notFound: true });
    setActionMsg(body?.message ?? "Summary deleted.");
    setConfirmDelete(null);
  }

  async function deleteMindMap() {
    setActionMsg("");
    setActionErr("");
    const response = await fetch(`/api/teacher/chapters/${chapterId}/mindmap`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
    if (!response.ok) {
      setActionErr(body?.error ?? "Failed to delete mind map");
      return;
    }
    setMindMapState({ loading: false, data: null, error: "", notFound: true });
    setActionMsg(body?.message ?? "Mind map deleted.");
    setConfirmDelete(null);
  }

  async function deleteVideos() {
    setActionMsg("");
    setActionErr("");
    const response = await fetch(`/api/teacher/chapters/${chapterId}/videos`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
    if (!response.ok) {
      setActionErr(body?.error ?? "Failed to delete videos");
      return;
    }
    setVideosState({ loading: false, data: null, error: "", notFound: true });
    setActionMsg(body?.message ?? "Videos deleted.");
    setConfirmDelete(null);
  }

  async function deleteQuiz() {
    setActionMsg("");
    setActionErr("");
    const response = await fetch(`/api/teacher/chapters/${chapterId}/quiz`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
    if (!response.ok) {
      setActionErr(body?.error ?? "Failed to delete quiz");
      return;
    }
    setQuizState({ loading: false, data: null, error: "", notFound: true });
    setActionMsg(body?.message ?? "Quiz deleted.");
    setConfirmDelete(null);
  }

  async function generateLearningPackage(force = false) {
    setActionMsg("");
    setActionErr("");
    setPackageLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/learning-package`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ force })
      });
      const body = (await response.json().catch(() => null)) as LearningPackageProgress | { error?: string } | null;
      if (!response.ok || !body || !("steps" in body)) {
        setActionErr((body as { error?: string } | null)?.error ?? "Failed to start learning package generation");
        return;
      }
      setPackageProgress(body);
      setActionMsg("Learning package generation started.");
    } finally {
      setPackageLoading(false);
    }
  }

  async function shareToClass() {
    if (!chapter || !course) return;
    setActionMsg("");
    setActionErr("");
    setShareLoading(true);
    try {
      const response = await fetch(`/api/teacher/chapters/${chapterId}/share`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ whatsappGroupInviteUrl })
      });
      const body = (await response.json().catch(() => null)) as ShareResponse | { error?: string } | null;
      if (!response.ok || !body || !("shareId" in body)) {
        setActionErr((body as { error?: string } | null)?.error ?? "Failed to create share link");
        return;
      }

      const workspaceLink = `${window.location.origin}/share/chapter/${body.shareId}`;
      setShareLink(workspaceLink);
      const message = [
        `📘 New Chapter Resources Available - ${chapter.title}`,
        "",
        "The original lecture document and all AI-generated learning resources are now available on UniMind.",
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
        `Prepared by: ${course.teacherName}`
      ].join("\n");
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      setActionMsg("Share link created and WhatsApp opened with a prepared message.");
    } finally {
      setShareLoading(false);
    }
  }

  if (pageLoading) {
    return (
      <div className="rounded-xl border border-border bg-background p-6">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  if (!chapter || !course) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError || "Chapter not found"}
        </div>
        <Link
          href={`/teacher/courses/${courseId}`}
          className="inline-flex items-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/60"
        >
          Back to Course
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/teacher/courses" className="hover:text-foreground">Curriculum</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/teacher/courses/${courseId}`} className="hover:text-foreground">{course.name}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{chapter.title}</span>
      </div>

      <section>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{chapter.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          AI-generated summary and assessment materials for lecture support.
        </p>
      </section>

      {actionErr ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{actionErr}</div>
      ) : null}
      {actionMsg ? (
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">{actionMsg}</div>
      ) : null}

      {!isCompleted ? (
        <div className="rounded-lg border border-border bg-background p-6 text-sm text-muted-foreground">
          This chapter is not completed yet. Summary and quiz become available after processing completes.
        </div>
      ) : (
        <section className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">Learning Package</p>
                  <h2 className="mt-1 text-lg font-bold tracking-tight text-foreground">Generate all resources in one action</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Summary, quiz, mind map, and recommended videos are prepared asynchronously.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void generateLearningPackage(packageReady)}
                  disabled={packageLoading || packageProgress?.state === "running"}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {packageLoading || packageProgress?.state === "running" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  {packageReady ? "Regenerate Package" : "Generate Learning Package"}
                </button>
              </div>
              {packageProgress ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <PackageStepRow label="Summary" status={packageProgress.steps.summary} />
                  <PackageStepRow label="Quiz" status={packageProgress.steps.quiz} />
                  <PackageStepRow label="Mind map" status={packageProgress.steps.mindMap} />
                  <PackageStepRow label="Videos" status={packageProgress.steps.videos} />
                </div>
              ) : null}
              {packageProgress?.error ? (
                <p className="mt-3 text-sm text-destructive">{packageProgress.error}</p>
              ) : null}
            </div>

            <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Class Distribution</p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-foreground">Share to class</h2>
              <input
                value={whatsappGroupInviteUrl}
                onChange={(event) => setWhatsappGroupInviteUrl(event.target.value)}
                placeholder="Optional WhatsApp group invite link"
                className="mt-3 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void shareToClass()}
                  disabled={shareLoading || !packageReady}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {shareLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                  Share To Class
                </button>
                {shareLink ? (
                  <>
                    <a
                      href={shareLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Preview
                    </a>
                    <button
                      type="button"
                      onClick={() => void navigator.clipboard.writeText(shareLink)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </button>
                  </>
                ) : null}
              </div>
              {!packageReady ? (
                <p className="mt-2 text-xs text-muted-foreground">Generate all package resources before sharing.</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-6 border-b border-border">
            <button
              type="button"
              onClick={() => setActiveTab("summary")}
              className={`border-b-2 pb-3 text-sm font-semibold ${activeTab === "summary"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              Summary
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("mindmap")}
              className={`border-b-2 pb-3 text-sm font-semibold ${activeTab === "mindmap"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              Mind Map
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("videos")}
              className={`border-b-2 pb-3 text-sm font-semibold ${activeTab === "videos"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              Videos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("quiz")}
              className={`border-b-2 pb-3 text-sm font-semibold ${activeTab === "quiz"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              Quiz
            </button>
          </div>

          <article className="overflow-hidden rounded-xl border border-border bg-background">
            <header className="flex flex-col gap-3 border-b border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                {activeTab === "summary"
                  ? "Academic Summary"
                  : activeTab === "mindmap"
                    ? "Chapter Mind Map"
                    : activeTab === "videos"
                      ? "Recommended Videos"
                    : "Chapter Quiz"}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {activeTab === "summary" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void generateSummary(summaryState.data !== null)}
                      disabled={summaryActionLoading || summaryState.loading}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {summaryState.data ? "Regenerate" : "Generate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete("summary")}
                      disabled={!summaryState.data}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-destructive/30 px-3 text-xs font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDownloadSummaryPdf()}
                      disabled={!summaryState.data || downloadingPdf}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-primary/5 px-3 text-xs font-semibold text-primary hover:bg-primary/10 disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {downloadingPdf ? "Preparing..." : "Download PDF"}
                    </button>
                  </>
                ) : activeTab === "mindmap" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void generateMindMap(shouldForceMindMapRegeneration(mindMapState))}
                      disabled={mindMapActionLoading || mindMapState.loading}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {shouldForceMindMapRegeneration(mindMapState) ? "Regenerate" : "Generate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete("mindmap")}
                      disabled={mindMapState.notFound}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-destructive/30 px-3 text-xs font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </>
                ) : activeTab === "videos" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void generateVideos(videosState.data !== null)}
                      disabled={videosActionLoading || videosState.loading}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {videosState.data ? "Regenerate" : "Generate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete("videos")}
                      disabled={!videosState.data}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-destructive/30 px-3 text-xs font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void generateQuiz(quizState.data !== null)}
                      disabled={quizActionLoading || quizState.loading}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {quizState.data ? "Regenerate" : "Generate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete("quiz")}
                      disabled={!quizState.data}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-destructive/30 px-3 text-xs font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </header>

            <div className="p-6">
              {activeTab === "summary" ? (
                summaryState.loading ? (
                  <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    Loading summary...
                  </div>
                ) : summaryState.error ? (
                  <p className="text-sm text-destructive">{summaryState.error}</p>
                ) : summaryState.notFound || !summaryState.data ? (
                  <p className="text-sm text-muted-foreground">No summary generated yet. Use the Generate button above.</p>
                ) : (
                  <div className="space-y-8">

                    {/* ── Overview ───────────────────────────────────────────── */}
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Overview</p>
                      <p className="text-base leading-8 text-foreground">
                        {summaryState.data.summary.overview}
                      </p>
                    </div>

                    {/* ── Key Concepts ───────────────────────────────────────── */}
                    {summaryState.data.summary.key_concepts.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Key Concepts</p>
                          <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                            {summaryState.data.summary.key_concepts.length}
                          </span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {summaryState.data.summary.key_concepts.map((concept) => (
                            <div
                              key={concept.term}
                              className="rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:bg-muted/40"
                            >
                              <p className="text-[11px] font-bold uppercase tracking-wide text-foreground">
                                {concept.term}
                              </p>
                              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                                {concept.explanation}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── Important Points ───────────────────────────────────── */}
                    {summaryState.data.summary.important_points.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Important Points</p>
                          <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                            {summaryState.data.summary.important_points.length}
                          </span>
                        </div>
                        <ul className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
                          {summaryState.data.summary.important_points.map((point, idx) => (
                            <li
                              key={`${idx}-${point.slice(0, 12)}`}
                              className="flex items-start gap-2.5 text-sm leading-6 text-foreground"
                            >
                              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* ── Definitions ────────────────────────────────────────── */}
                    {summaryState.data.summary.definitions.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Definitions</p>
                          <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                            {summaryState.data.summary.definitions.length}
                          </span>
                        </div>
                        <dl className="divide-y divide-border rounded-xl border border-border bg-muted/20 overflow-hidden">
                          {summaryState.data.summary.definitions.map((def) => (
                            <div
                              key={def.term}
                              className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:gap-6 sm:py-3 transition-colors hover:bg-muted/40"
                            >
                              <dt className="w-full flex-shrink-0 text-[11px] font-bold uppercase tracking-wide text-foreground sm:w-36">
                                {def.term}
                              </dt>
                              <dd className="text-sm leading-6 text-muted-foreground">
                                {def.definition}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    {/* ── Metadata footer ────────────────────────────────────── */}
                    {summaryState.data.metadata && (
                      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                        {summaryState.data.metadata.modelUsed && (
                          <span className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold text-muted-foreground">
                            Model: {summaryState.data.metadata.modelUsed}
                          </span>
                        )}
                        {summaryState.data.metadata.tokenUsage !== undefined && (
                          <span className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold text-muted-foreground">
                            Tokens: {summaryState.data.metadata.tokenUsage.toLocaleString()}
                          </span>
                        )}
                        {summaryState.data.metadata.generationMs !== undefined && (
                          <span className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold text-muted-foreground">
                            Generated in: {(summaryState.data.metadata.generationMs / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )
              ) : activeTab === "mindmap" ? (
                mindMapState.loading ? (
                  <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    Loading mind map...
                  </div>
                ) : mindMapState.error ? (
                  <p className="text-sm text-destructive">{mindMapState.error}</p>
                ) : mindMapState.notFound || !mindMapState.data ? (
                  <p className="text-sm text-muted-foreground">No mind map generated yet. Use the Generate button above.</p>
                ) : (
                  <div className="space-y-6">
                    <MindMapPanel mindMap={mindMapState.data.mindMap} />

                    {mindMapState.data.metadata && (
                      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                        {mindMapState.data.metadata.modelUsed && (
                          <span className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold text-muted-foreground">
                            Model: {mindMapState.data.metadata.modelUsed}
                          </span>
                        )}
                        {mindMapState.data.metadata.tokenUsage !== undefined && (
                          <span className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold text-muted-foreground">
                            Tokens: {mindMapState.data.metadata.tokenUsage.toLocaleString()}
                          </span>
                        )}
                        {mindMapState.data.metadata.generationMs !== undefined && (
                          <span className="rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold text-muted-foreground">
                            Generated in: {(mindMapState.data.metadata.generationMs / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )
              ) : activeTab === "videos" ? (
                videosState.loading ? (
                  <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    Loading videos...
                  </div>
                ) : videosState.error ? (
                  <p className="text-sm text-destructive">{videosState.error}</p>
                ) : videosState.notFound || !videosState.data ? (
                  <p className="text-sm text-muted-foreground">No videos generated yet. Use the Generate button above.</p>
                ) : (
                  <VideoRecommendationsPanel recommendations={videosState.data.recommendations} />
                )
              ) : quizState.loading ? (
                <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  Loading quiz...
                </div>
              ) : quizState.error ? (
                <p className="text-sm text-destructive">{quizState.error}</p>
              ) : quizState.notFound || !quizState.data ? (
                <p className="text-sm text-muted-foreground">No quiz generated yet. Use the Generate button above.</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">{quizState.data.quiz.title}</p>
                    <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {quizState.data.quiz.questions.length} questions
                    </span>
                  </div>
                  {quizState.data.quiz.questions.map((question, index) => (
                    <div key={question.id} className="rounded-xl border border-border bg-muted/20 p-5">
                      <p className="text-sm font-semibold text-foreground">
                        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-[11px] font-bold text-primary">
                          {index + 1}
                        </span>
                        {question.question}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {question.options.map((option, optionIndex) => (
                          <li
                            key={`${question.id}-${optionIndex}`}
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${optionIndex === question.correctIndex
                              ? "bg-primary/10 font-semibold text-primary"
                              : "text-muted-foreground"
                              }`}
                          >
                            <span className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded text-[10px] font-bold ${optionIndex === question.correctIndex
                              ? "bg-primary text-white"
                              : "bg-muted text-muted-foreground"
                              }`}>
                              {String.fromCharCode(65 + optionIndex)}
                            </span>
                            {option}
                          </li>
                        ))}
                      </ul>
                      {question.explanation && (
                        <p className="mt-3 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs leading-5 text-muted-foreground">
                          <span className="font-semibold text-foreground">Explanation: </span>
                          {question.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>
        </section>
      )}

      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-5 shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wide text-destructive">Confirm deletion</p>
            <h3 className="mt-1 text-lg font-bold text-foreground">
              Delete {confirmDelete === "summary" ? "summary" : confirmDelete === "mindmap" ? "mind map" : confirmDelete === "videos" ? "videos" : "quiz"}?
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This action cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmDelete === "summary") {
                    void deleteSummary();
                  } else if (confirmDelete === "mindmap") {
                    void deleteMindMap();
                  } else if (confirmDelete === "videos") {
                    void deleteVideos();
                  } else {
                    void deleteQuiz();
                  }
                }}
                className="rounded-lg bg-destructive px-3 py-2 text-xs font-semibold text-destructive-foreground hover:opacity-90"
              >
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
