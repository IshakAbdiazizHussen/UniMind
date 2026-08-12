"use client";

import { CheckCircle2, ChevronRight, Loader2, Save, X } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

type MetaResponse = {
  teacher: {
    fullName: string;
    facultyId: string;
  };
  semesters: Array<{
    id: string;
    name: string;
    facultyId: string;
  }>;
};

export default function CreateCoursePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [semesters, setSemesters] = useState<Array<{ id: string; name: string }>>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadMeta() {
      setLoadingMeta(true);
      setError("");
      try {
        const response = await fetch("/api/teacher/courses", {
          method: "GET",
          cache: "no-store"
        });
        const payload = (await response.json().catch(() => null)) as MetaResponse | { error?: string } | null;
        if (!response.ok || !payload || !("semesters" in payload)) {
          setError((payload as { error?: string } | null)?.error ?? "Failed to load setup data");
          return;
        }
        setSemesters(payload.semesters.map((semester) => ({ id: semester.id, name: semester.name })));
      } finally {
        setLoadingMeta(false);
      }
    }
    void loadMeta();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!courseName.trim() || !semesterId) {
      setError("Course name and semester are required.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/teacher/courses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          courseName: courseName.trim(),
          courseCode: courseCode.trim() || undefined,
          semesterId
        })
      });

      const payload = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
      if (!response.ok) {
        setError(payload?.error ?? "Failed to create course");
        return;
      }

      setSuccess(payload?.message ?? "Course created successfully");
      await queryClient.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      setTimeout(() => {
        router.replace("/teacher/courses");
      }, 700);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest animate-fade-in">
        <Link href="/teacher" className="text-muted-foreground hover:text-primary transition-colors">
          Console
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <Link href="/teacher/courses" className="text-muted-foreground hover:text-primary transition-colors">
          Portfolio
        </Link>
        <ChevronRight className="h-3 w-3 text-muted" />
        <span className="text-primary tracking-tight">New Course</span>
      </div>

      <section className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <h1 className="text-4xl font-bold tracking-tighter text-foreground leading-tight uppercase">Create New Course</h1>
        <p className="mt-2 text-lg text-muted-foreground font-medium leading-relaxed">
          Fill in the details below to set up your new course.
        </p>
      </section>

      <form onSubmit={onSubmit} className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <div className="rounded-xl border border-border bg-white p-8 shadow-sm space-y-10">
          <section className="grid gap-8 md:grid-cols-[240px_1fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1">Course Info</p>
              <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Basic Details</h2>
              <p className="mt-2 text-sm text-muted-foreground font-medium leading-relaxed">
                Enter the course name and code.
              </p>
            </div>
            <div className="space-y-6">
              <div className="group">
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-focus-within:text-primary transition-colors">Course Name</label>
                <div className="flex items-center gap-3 rounded-xl border border-border bg-slate-50/50 p-1 group focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary/50 transition-all">
                  <input
                    value={courseName}
                    onChange={(event) => setCourseName(event.target.value)}
                    placeholder="e.g. Advanced Machine Learning"
                    className="w-full bg-transparent px-4 py-3 text-sm font-bold text-foreground placeholder:text-muted-foreground outline-none"
                    required
                  />
                </div>
                <p className="mt-2 text-[10px] text-muted-foreground font-medium italic">Full formal title of the course.</p>
              </div>

              <div className="group">
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-focus-within:text-primary transition-colors">Course Code (Optional)</label>
                <div className="flex items-center gap-3 rounded-xl border border-border bg-slate-50/50 p-1 group focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary/50 transition-all">
                  <input
                    value={courseCode}
                    onChange={(event) => setCourseCode(event.target.value)}
                    placeholder="e.g. CS-402"
                    className="w-full bg-transparent px-4 py-3 text-sm font-bold text-foreground placeholder:text-muted-foreground outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-8 border-t border-border/40 pt-10 md:grid-cols-[240px_1fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1">Time Period</p>
              <h2 className="text-xl font-bold text-foreground uppercase tracking-tight">Semester</h2>
              <p className="mt-2 text-sm text-muted-foreground font-medium leading-relaxed">
                Select the semester for this course.
              </p>
            </div>
            <div>
              <div className="group">
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-focus-within:text-primary transition-colors">Semester</label>
                <div className="relative flex items-center rounded-xl border border-border bg-slate-50/50 p-1 group focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary/50 transition-all">
                  <select
                    value={semesterId}
                    onChange={(event) => setSemesterId(event.target.value)}
                    className="w-full bg-transparent px-4 py-3 text-sm font-bold text-foreground outline-none appearance-none cursor-pointer"
                    disabled={loadingMeta}
                    required
                  >
                    <option value="" disabled>
                      {loadingMeta
                        ? "Loading Semesters..."
                        : semesters.length
                          ? "Select Semester"
                          : "No semesters found"}
                    </option>
                    {semesters.map((semester) => (
                      <option key={semester.id} value={semester.id} className="font-medium text-foreground">
                        {semester.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-4 text-muted-foreground group-focus-within:text-primary transition-colors">
                    <ChevronRight className="h-4 w-4 rotate-90" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {error ? (
            <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight text-destructive animate-fade-in">
              <X className="h-5 w-5" />
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight text-primary animate-fade-in">
              <CheckCircle2 className="h-5 w-5" />
              {success}
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3 pt-6 border-t border-border/40">
            <div className="flex items-center gap-2 text-[9px] font-bold text-primary uppercase tracking-[0.3em] leading-none">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Drafts saved automatically
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/teacher/courses"
                className="rounded-xl px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                Discard
              </Link>
              <button
                type="submit"
                disabled={saving || loadingMeta}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40"
              >
                {saving ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? "Creating..." : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

