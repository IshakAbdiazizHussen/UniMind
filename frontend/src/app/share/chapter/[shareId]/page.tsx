"use client";

import { Download, Loader2, Send } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChapterMindMap } from "@/components/chapter-mind-map";

type Workspace = {
  shareId: string;
  chapter: {
    title: string;
    courseName: string;
    semesterName: string;
    teacherName: string;
    pdf: { filename: string; downloadPath: string };
  };
  resources: {
    summary: null | {
      summary: {
        overview: string;
        key_concepts: Array<{ term: string; explanation: string }>;
        important_points: string[];
        definitions: Array<{ term: string; definition: string }>;
      };
    };
    quiz: null | {
      quiz: {
        title: string;
        questions: Array<{
          id: string;
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
      };
    };
    mindMap: null | {
      mindMap: {
        nodes: Array<{ id: string; label: string; type: "core" | "subconcept" | "example"; description: string }>;
        edges: Array<{ from: string; to: string; relation: "defines" | "requires" | "part_of" | "leads_to" | "example_of" }>;
      };
    };
    videos: null | {
      recommendations: {
        title: string;
        query: string;
        videos: Array<{
          videoId: string;
          title: string;
          channelTitle: string;
          description: string;
          thumbnailUrl: string;
          url: string;
          matchedTopic: string;
          matchReason: string;
        }>;
      };
    };
  };
};

type ChatMessage = {
  id: string;
  role: "student" | "assistant";
  text: string;
};

const tabs = ["summary", "quiz", "mindMap", "videos", "ask"] as const;
type Tab = (typeof tabs)[number];

export default function SharedChapterPage() {
  const params = useParams<{ shareId: string }>();
  const shareId = params?.shareId ?? "";
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("summary");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [askLoading, setAskLoading] = useState(false);
  const [askError, setAskError] = useState("");

  useEffect(() => {
    async function loadWorkspace() {
      if (!shareId) return;
      setLoading(true);
      setError("");
      const response = await fetch(`/api/share/chapter/${shareId}`, { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as Workspace | { error?: string } | null;
      if (!response.ok || !body || !("chapter" in body)) {
        setError((body as { error?: string } | null)?.error ?? "Shared chapter workspace not found");
        setLoading(false);
        return;
      }
      setWorkspace(body);
      setLoading(false);
    }

    void loadWorkspace();
  }, [shareId]);

  async function askUniMind() {
    const value = question.trim();
    if (!value) return;

    setMessages((prev) => [...prev, { id: `q-${Date.now()}`, role: "student", text: value }]);
    setQuestion("");
    setAskError("");
    setAskLoading(true);
    try {
      const response = await fetch(`/api/share/chapter/${shareId}/ask`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: value })
      });
      const body = (await response.json().catch(() => null)) as { answer?: string; error?: string } | null;
      if (!response.ok || !body?.answer) {
        setAskError(body?.error ?? "Failed to get answer");
        return;
      }
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", text: body.answer ?? "" }]);
    } finally {
      setAskLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </main>
    );
  }

  if (error || !workspace) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
          {error || "Shared chapter workspace not found"}
        </div>
      </main>
    );
  }

  const summary = workspace.resources.summary?.summary;
  const quiz = workspace.resources.quiz?.quiz;
  const mindMap = workspace.resources.mindMap?.mindMap;
  const videos = workspace.resources.videos?.recommendations;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <header className="border-b border-border pb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">UniMind Chapter Workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{workspace.chapter.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {workspace.chapter.courseName} | {workspace.chapter.semesterName} | Prepared by {workspace.chapter.teacherName}
          </p>
          <a
            href={`/api/share/chapter/${workspace.shareId}/pdf`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            <Download className="h-4 w-4" />
            Open Original PDF
          </a>
        </header>

        <nav className="mt-6 flex gap-5 overflow-x-auto border-b border-border">
          {tabs.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`whitespace-nowrap border-b-2 pb-3 text-sm font-semibold ${tab === item ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {item === "mindMap" ? "Mind Map" : item === "ask" ? "Ask UniMind" : item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </nav>

        <section className="mt-6 rounded-xl border border-border bg-background p-5 shadow-sm sm:p-6">
          {tab === "summary" ? (
            summary ? (
              <div className="space-y-6">
                <p className="text-base leading-8 text-foreground">{summary.overview}</p>
                <ResourceList title="Important Points" items={summary.important_points} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {summary.key_concepts.map((concept) => (
                    <div key={concept.term} className="rounded-lg border border-border bg-muted/20 p-4">
                      <p className="text-sm font-semibold text-foreground">{concept.term}</p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{concept.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Empty label="Summary is not available yet." />
            )
          ) : tab === "quiz" ? (
            quiz ? (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-foreground">{quiz.title}</h2>
                {quiz.questions.map((item, index) => (
                  <div key={item.id} className="rounded-lg border border-border bg-muted/20 p-4">
                    <p className="font-semibold text-foreground">{index + 1}. {item.question}</p>
                    <ul className="mt-3 space-y-2">
                      {item.options.map((option, optionIndex) => (
                        <li key={`${item.id}-${optionIndex}`} className={optionIndex === item.correctIndex ? "text-sm font-semibold text-primary" : "text-sm text-muted-foreground"}>
                          {String.fromCharCode(65 + optionIndex)}. {option}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-sm text-muted-foreground">{item.explanation}</p>
                  </div>
                ))}
              </div>
            ) : (
              <Empty label="Quiz is not available yet." />
            )
          ) : tab === "mindMap" ? (
            mindMap ? <ChapterMindMap mindMap={mindMap} /> : <Empty label="Mind map is not available yet." />
          ) : tab === "videos" ? (
            videos ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {videos.videos.map((video) => (
                  <article key={video.videoId} className="overflow-hidden rounded-lg border border-border bg-background">
                    {video.thumbnailUrl ? <img src={video.thumbnailUrl} alt={video.title} className="h-44 w-full object-cover" /> : null}
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{video.matchedTopic}</p>
                      <a href={video.url} target="_blank" rel="noreferrer" className="mt-1 block font-semibold text-foreground hover:text-primary">{video.title}</a>
                      <p className="mt-1 text-sm text-muted-foreground">{video.channelTitle}</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{video.matchReason}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <Empty label="Videos are not available yet." />
            )
          ) : (
            <div className="space-y-4">
              <div className="min-h-52 space-y-3 rounded-lg border border-border bg-muted/20 p-3">
                {!messages.length ? <p className="text-sm text-muted-foreground">Ask a question about this chapter.</p> : null}
                {messages.map((message) => (
                  <div key={message.id} className={`flex ${message.role === "student" ? "justify-end" : "justify-start"}`}>
                    <p className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm leading-6 ${message.role === "student" ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground"}`}>
                      {message.text}
                    </p>
                  </div>
                ))}
                {askLoading ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : null}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void askUniMind();
                  }}
                  placeholder="Ask about the chapter..."
                  className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => void askUniMind()}
                  disabled={askLoading || !question.trim()}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </div>
              {askError ? <p className="text-sm text-destructive">{askError}</p> : null}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function ResourceList(props: { title: string; items: string[] }) {
  if (!props.items.length) return null;
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">{props.title}</h2>
      <ul className="mt-3 space-y-2">
        {props.items.map((item, index) => (
          <li key={`${index}-${item.slice(0, 12)}`} className="rounded-lg border border-border bg-muted/20 px-4 py-3 text-sm leading-6 text-foreground">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Empty(props: { label: string }) {
  return <p className="text-sm text-muted-foreground">{props.label}</p>;
}
