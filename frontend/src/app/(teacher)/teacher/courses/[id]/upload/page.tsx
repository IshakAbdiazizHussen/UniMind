"use client";

import { CheckSquare, ChevronRight, FileText, Loader2, Sparkles, UploadCloud, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useMemo, useRef, useState } from "react";

export default function UploadCourseChapterPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const courseId = params?.id ?? "";
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const defaultTitle = useMemo(() => {
    if (!file) {
      return "";
    }
    return file.name.replace(/\.[^.]+$/, "");
  }, [file]);

  function onSelectFile(selected: File | null) {
    if (!selected) {
      return;
    }
    setFile(selected);
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^.]+$/, ""));
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!courseId) {
      setError("Course id is missing");
      return;
    }
    if (!file) {
      setError("Please choose a PDF file");
      return;
    }

    const finalTitle = title.trim() || defaultTitle || "New Chapter";

    const form = new FormData();
    form.append("title", finalTitle);
    form.append("courseInstanceId", courseId);
    form.append("file", file);

    setSaving(true);
    try {
      const response = await fetch("/api/teacher/chapters", {
        method: "POST",
        body: form
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; message?: string; chapterId?: string; status?: string }
        | null;
      if (!response.ok) {
        setError(payload?.error ?? "Failed to upload chapter");
        return;
      }

      setSuccess(payload?.message ?? "Upload started. UniMind will bring you back to the chapter workspace when processing is ready.");
      setTimeout(() => {
        if (payload?.chapterId) {
          router.replace(`/teacher/courses/${courseId}/processing/${payload.chapterId}`);
          return;
        }
        router.replace(`/teacher/courses/${courseId}`);
      }, 900);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest animate-fade-in">
        <Link href="/teacher" className="text-muted-foreground hover:text-primary transition-colors">
          Dashboard
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <Link href="/teacher/courses" className="text-muted-foreground hover:text-primary transition-colors">
          Courses
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <Link href={`/teacher/courses/${courseId}`} className="text-primary tracking-tight">
          Upload
        </Link>
      </div>

      <section className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <h1 className="text-4xl font-bold tracking-tighter text-foreground leading-tight uppercase">Upload Chapter</h1>
        <p className="mt-2 text-lg text-muted-foreground font-medium leading-relaxed">
          Add the source PDF. UniMind will process it, then return you to the course workspace to generate and review resources.
        </p>
      </section>

      <form onSubmit={onSubmit} className="space-y-6 animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <section className="rounded-xl border border-border bg-white p-8 shadow-sm">
          <div className="mb-8">
            <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Chapter Title</label>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-slate-50/50 p-1 group focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary/50 transition-all">
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Introduction to AI"
                className="w-full bg-transparent px-4 py-3 text-sm font-bold text-foreground placeholder:text-muted-foreground outline-none"
              />
            </div>
          </div>

          <div
            className={`group relative rounded-xl border-2 border-dashed transition-all duration-300 p-12 text-center ${file
              ? "border-primary/20 bg-primary/5"
              : "border-border bg-slate-50/50 hover:border-primary/20 hover:bg-primary/5"
              }`}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const dropped = event.dataTransfer.files?.[0] ?? null;
              onSelectFile(dropped);
            }}
          >
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-xl bg-white text-primary shadow-sm group">
              <UploadCloud className="h-10 w-10 transition-transform group-hover:-translate-y-1" />
            </div>

            <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">Choose Source File</h3>
            <p className="mt-1 text-sm text-muted-foreground font-medium">Drag and drop your PDF here or click to browse</p>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Requirements: PDF <span className="mx-2">•</span> max 20MB</p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(event) => onSelectFile(event.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm hover:opacity-90 active:scale-95 transition-all"
            >
              Select File
            </button>
          </div>

          {file ? (
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4 animate-scale-in">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground uppercase tracking-tight">{file.name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">File Prepared</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-white hover:text-destructive transition-all"
                aria-label="Remove file"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-primary/10 bg-primary/5 p-6 flex items-start gap-4">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-1">What Happens Next</h2>
            <p className="text-xs text-primary/70 font-medium leading-relaxed italic">
              After upload, UniMind indexes the chapter and opens the course workspace when resource generation is ready.
            </p>
          </div>
        </section>

        {error ? (
          <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight text-destructive animate-fade-in">
            <XCircle className="h-5 w-5" />
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-xl bg-primary/10 border border-primary/20 p-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight text-primary animate-fade-in">
            <CheckSquare className="h-5 w-5" />
            {success}
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-3 pt-4">
          <Link
            href={`/teacher/courses/${courseId}`}
            className="rounded-xl px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-3 rounded-xl bg-primary px-8 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40"
          >
            {saving ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <CheckSquare className="h-5 w-5" />
            )}
            {saving ? "Uploading..." : "Upload Chapter"}
          </button>
        </div>
      </form>
    </div>
  );
}
