"use client";

import { ChevronLeft, FileText, Brain, PlayCircle, Award, Loader2, MessageSquare, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Components
import { ChapterMindMap } from "@/components/chapter-mind-map";
import { SummaryView } from "@/components/workspace/SummaryView";
import { AiSidebar } from "@/components/workspace/AiSidebar";
import { VideoView } from "@/components/workspace/VideoView";
import { QuizView } from "@/components/workspace/QuizView";
import { WorkspaceTabs } from "@/components/workspace/WorkspaceTabs";

// Types
type CoursePayload = {
  course: {
    id: string;
    name: string;
    semesterName: string;
    teacherName: string;
    code: string;
  };
  chapters: Array<{
    id: string;
    title: string;
    status: "PROCESSING" | "COMPLETED" | "FAILED";
    updatedAt: string;
  }>;
};

type SummaryResponse = {
  chapterId: string;
  summary: {
    overview: string;
    key_concepts: Array<{ term: string; explanation: string }>;
    important_points: string[];
    definitions: Array<{ term: string; definition: string }>;
  };
};

type MindMapResponse = {
  chapterId: string;
  mindMap: any; 
};

type VideoRecommendationsResponse = {
  chapterId: string;
  provider: string;
  recommendations: {
    title: string;
    query: string;
    videos: any[];
  };
};

type QuizResponse = {
  chapterId: string;
  quiz: {
    title: string;
    questions: any[];
  };
};

type AskResponse = {
  chapterId: string;
  answer: string;
  confidence: "low" | "medium" | "high";
  evidence: Array<{ chunkPosition: number }>;
};

type ChatMessage = {
  id: string;
  role: "student" | "assistant";
  text: string;
  confidence?: AskResponse["confidence"];
};

const TABS = [
  { id: "summary", label: "Summary", icon: FileText },
  { id: "mindmap", label: "Mind Map", icon: Brain },
  { id: "videos", label: "Related Videos", icon: PlayCircle },
  { id: "quiz", label: "Quiz", icon: Award },
];

export default function StudentChapterPage() {
  const params = useParams<{ id: string; chapterId: string }>();
  const courseId = params?.id ?? "";
  const chapterId = params?.chapterId ?? "";

  const [activeTab, setActiveTab] = useState<"summary" | "mindmap" | "videos" | "quiz">("summary");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [courseData, setCourseData] = useState<CoursePayload | null>(null);
  
  // Mobile sidebar states
  const [aiSidebarOpen, setAiSidebarOpen] = useState(false);

  // Data states
  const [summaryData, setSummaryData] = useState<SummaryResponse | null>(null);
  const [mindMapData, setMindMapData] = useState<MindMapResponse | null>(null);
  const [videosData, setVideosData] = useState<VideoRecommendationsResponse | null>(null);
  const [quizData, setQuizData] = useState<QuizResponse | null>(null);

  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [askLoading, setAskLoading] = useState(false);

  const chapter = courseData?.chapters.find((item) => item.id === chapterId) ?? null;
  const isReady = chapter?.status === "COMPLETED";

  useEffect(() => {
    async function loadData() {
      if (!courseId || !chapterId) return;
      setLoading(true);
      setError("");

      try {
        const courseRes = await fetch(`/api/student/courses/${courseId}`, { cache: "no-store" });
        const courseBody = await courseRes.json();
        if (!courseRes.ok) throw new Error(courseBody.error || "Failed to load chapter");
        setCourseData(courseBody);

        const target = courseBody.chapters.find((item: any) => item.id === chapterId);
        if (!target || target.status !== "COMPLETED") {
          setLoading(false);
          return;
        }

        const [sum, mm, vid, qz] = await Promise.all([
          fetch(`/api/student/chapters/${chapterId}/summary`).then(r => r.json()),
          fetch(`/api/student/chapters/${chapterId}/mindmap`).then(r => r.json()),
          fetch(`/api/student/chapters/${chapterId}/videos`).then(r => r.json()),
          fetch(`/api/student/chapters/${chapterId}/quiz`).then(r => r.json()),
        ]);

        setSummaryData(sum);
        setMindMapData(mm);
        setVideosData(vid);
        setQuizData(qz);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [courseId, chapterId]);

  const handleAskAi = async (question: string) => {
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "student", text: question };
    setChatMessages(prev => [...prev, userMsg]);
    setAskLoading(true);

    try {
      const res = await fetch(`/api/student/chapters/${chapterId}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get response");

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: data.answer,
        confidence: data.confidence,
      };
      setChatMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setAskLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center p-6">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="h-20 w-20 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
            <Brain className="absolute inset-0 m-auto h-8 w-8 text-primary animate-pulse" />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-foreground mb-1">Building Your Workspace</h3>
            <p className="text-sm font-medium text-muted-foreground">Synthesizing AI study materials...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !courseData || !chapter) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="h-20 w-20 rounded-[2.5rem] bg-destructive/10 flex items-center justify-center mb-8">
          <Brain className="h-10 w-10 text-destructive" />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-4">Workspace Unavailable</h2>
        <p className="text-muted-foreground max-w-md mb-10 text-lg">{error || "The requested chapter could not be found."}</p>
        <Link href={`/student/courses/${courseId}`} className="btn-secondary px-8 py-4">
          <ChevronLeft className="h-5 w-5" />
          Return to Course
        </Link>
      </div>
    );
  }

  const starterPrompts = [
    "Explain the core concepts in simple terms",
    "What are the most likely exam questions?",
    "Give me a real-world example of this chapter",
    "Summarize the key takeaways"
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-6 lg:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <Link
              href={`/student/courses/${courseId}`}
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to course
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary sm:text-xs">
              <span className="max-w-full truncate">{courseData.course.name}</span>
              <span className="text-muted-foreground">/</span>
              <span>Chapter {courseData.chapters.findIndex((c) => c.id === chapterId) + 1}</span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {chapter.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-slate-50 px-3 py-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white text-[10px] font-bold text-primary">
                  {courseData.course.teacherName.charAt(0)}
                </span>
                {courseData.course.teacherName}
              </span>
              <span className="rounded-full border border-border bg-slate-50 px-3 py-1.5">{courseData.course.semesterName}</span>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-primary">AI Enhanced</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAiSidebarOpen(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] xl:hidden"
          >
            <MessageSquare className="h-4 w-4" />
            Ask UniMind
          </button>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <main className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <div className="border-b border-border bg-white px-3 py-3 sm:px-5">
            <WorkspaceTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
          </div>

          <div className="bg-slate-50/70 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
            <div className="mx-auto max-w-5xl">
              {!isReady ? (
                <div className="flex flex-col items-center justify-center py-16 text-center sm:py-20">
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-50 shadow-inner">
                    <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-foreground">Assembling Study Intelligence</h3>
                  <p className="max-w-sm text-base leading-relaxed text-muted-foreground sm:text-lg">
                    UniMind is analyzing your materials to build your summary, mind map, videos, and quiz.
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    {activeTab === "summary" && summaryData && (
                      <SummaryView
                        summary={summaryData.summary}
                        metadata={{
                          chapterTitle: chapter.title,
                          courseName: courseData.course.name,
                          instructorName: courseData.course.teacherName,
                          semesterName: courseData.course.semesterName
                        }}
                      />
                    )}
                    {activeTab === "mindmap" && mindMapData && (
                      <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-border bg-white shadow-sm sm:min-h-[560px] lg:min-h-[680px]">
                        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:22px_22px] opacity-70" />
                        <div className="relative h-full">
                          <ChapterMindMap mindMap={mindMapData.mindMap} />
                        </div>
                      </div>
                    )}
                    {activeTab === "videos" && videosData && (
                      <VideoView recommendations={videosData.recommendations} />
                    )}
                    {activeTab === "quiz" && quizData && (
                      <QuizView title={quizData.quiz.title} questions={quizData.quiz.questions} />
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>
        </main>

        <aside className="sticky top-24 hidden h-[calc(100vh-7rem)] overflow-hidden rounded-2xl border border-border bg-white shadow-sm xl:block">
          <AiSidebar
            messages={chatMessages}
            isLoading={askLoading}
            onSendMessage={handleAskAi}
            starterPrompts={starterPrompts}
          />
        </aside>
      </div>

      <AnimatePresence>
        {aiSidebarOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close AI copilot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAiSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm xl:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="fixed inset-y-0 right-0 z-50 w-[92vw] max-w-[430px] overflow-hidden border-l border-border bg-white shadow-2xl xl:hidden"
            >
              <button
                type="button"
                onClick={() => setAiSidebarOpen(false)}
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-foreground shadow-sm"
                aria-label="Close copilot"
              >
                <X className="h-5 w-5" />
              </button>
              <AiSidebar
                messages={chatMessages}
                isLoading={askLoading}
                onSendMessage={handleAskAi}
                starterPrompts={starterPrompts}
              />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
