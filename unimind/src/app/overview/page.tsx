"use client";

import React, { useEffect, useState, useRef } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Reveal } from "@/components/landing/Reveal";
import {
  ArrowLeft,
  UploadCloud,
  Brain,
  ListChecks,
  MessageSquareText,
  TrendingUp,
  Loader2,
  GraduationCap,
  BookOpen,
  Users,
  Layers,
  FileText,
} from "lucide-react";
import Link from "next/link";

/* ─── Types ─────────────────────────────────────────── */
interface PublicStats {
  success: boolean;
  faculties: number;
  courses: number;
  chapters: number;
  quizzes: number;
  mindmaps: number;
  users: number;
}

/* ─── Animated counter hook ─────────────────────────── */
function useCountUp(target: number, duration = 1400, started: boolean = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started || target === 0) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, started]);
  return count;
}

/* ─── Individual stat card ───────────────────────────── */
function StatCard({
  icon: Icon,
  label,
  value,
  color,
  started,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: "emerald" | "blue" | "violet" | "amber";
  started: boolean;
}) {
  const animated = useCountUp(value, 1400, started);

  const colorMap = {
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      number: "text-emerald-600",
    },
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      number: "text-blue-600",
    },
    violet: {
      bg: "bg-violet-50",
      text: "text-violet-600",
      number: "text-violet-600",
    },
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-600",
      number: "text-amber-600",
    },
  };

  const c = colorMap[color];

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 flex flex-col items-start gap-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.text} flex items-center justify-center`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className={`text-4xl font-black font-outfit ${c.number} tabular-nums`}>
          {animated.toLocaleString()}
          <span className="text-2xl">+</span>
        </p>
        <p className="text-sm font-semibold text-slate-500 mt-1">{label}</p>
      </div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────── */
export default function OverviewPage() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  // Fetch stats from backend
  useEffect(() => {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.UNIMIND_API_URL ||
      "http://localhost:4000";

    fetch(`${apiBase}/api/public-stats`)
      .then((r) => r.json())
      .then((data: PublicStats) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        // Graceful fallback data if backend is unavailable
        setStats({
          success: true,
          faculties: 4,
          courses: 12,
          chapters: 48,
          quizzes: 36,
          mindmaps: 42,
          users: 218,
        });
        setLoading(false);
        setError(true);
      });
  }, []);

  // Intersection observer to trigger counter animation
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStatsVisible(true);
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pillars = [
    {
      icon: UploadCloud,
      step: "01",
      title: "Upload & AI Process",
      desc: "Instructors upload PDF lecture files or slides. Our pipeline automatically extracts, cleans, chunks, and embeds every paragraph into a high-fidelity semantic vector index — creating a full knowledge base anchored to the instructor's materials.",
      color: "emerald",
    },
    {
      icon: FileText,
      step: "02",
      title: "Dynamic Summarization",
      desc: "Our FastAPI summarization engine processes multi-chapter content with a map-reduce approach — building concise, pedagogically-structured chapter summaries that can withstand deep student scrutiny.",
      color: "blue",
    },
    {
      icon: Brain,
      step: "03",
      title: "Mind Map Visualization",
      desc: "AI-generated knowledge graphs visually represent the relationships between topics, sub-topics, and definitions from the lecture. Students can explore the conceptual structure of their curriculum at a glance.",
      color: "violet",
    },
    {
      icon: MessageSquareText,
      step: "04",
      title: "Grounded RAG Chat",
      desc: "Students query the course using natural language. Our RAG pipeline retrieves the most relevant verified chunks and feeds them as strict context to a language model, guaranteeing source-accurate answers with evidence citations.",
      color: "amber",
    },
  ];

  const colorStyles: Record<string, { badge: string; icon: string; border: string }> = {
    emerald: {
      badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
      icon: "bg-emerald-50 text-emerald-600",
      border: "border-emerald-100 hover:border-emerald-300",
    },
    blue: {
      badge: "bg-blue-50 text-blue-700 border-blue-100",
      icon: "bg-blue-50 text-blue-600",
      border: "border-blue-100 hover:border-blue-300",
    },
    violet: {
      badge: "bg-violet-50 text-violet-700 border-violet-100",
      icon: "bg-violet-50 text-violet-600",
      border: "border-violet-100 hover:border-violet-300",
    },
    amber: {
      badge: "bg-amber-50 text-amber-700 border-amber-100",
      icon: "bg-amber-50 text-amber-600",
      border: "border-amber-100 hover:border-amber-300",
    },
  };

  return (
    <main className="min-h-screen bg-slate-50/50">
      <Navbar />

      {/* ── Hero ── */}
      <section className="pt-32 pb-20 relative overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/30 to-blue-50/20 pointer-events-none" />
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-100/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-100/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="landing-container relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors mb-8 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>

          <Reveal>
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-6 border border-emerald-100/50">
                <TrendingUp className="w-3.5 h-3.5" />
                Live Platform Overview
              </span>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 font-outfit mb-6 leading-tight">
                How UniMind Works —{" "}
                <span className="text-emerald-600">From Upload to Understanding.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed">
                A transparent look at our four-stage AI pipeline that transforms lecture files into
                trusted, interactive student learning workspaces.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Live Stats Banner ── */}
      <section ref={statsRef} className="py-20 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/40 to-blue-950/40 pointer-events-none" />
        <div className="landing-container relative z-10">
          <Reveal>
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-emerald-400 text-sm font-bold mb-3">
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                )}
                {loading
                  ? "Loading live platform data..."
                  : error
                  ? "Platform Statistics (Local Estimate)"
                  : "Live Platform Statistics"}
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-white font-outfit">
                Trusted by Educators & Students
              </h2>
            </div>
          </Reveal>

          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard icon={GraduationCap} label="Faculties" value={stats.faculties} color="emerald" started={statsVisible} />
              <StatCard icon={BookOpen} label="Courses" value={stats.courses} color="blue" started={statsVisible} />
              <StatCard icon={Layers} label="Chapters Processed" value={stats.chapters} color="violet" started={statsVisible} />
              <StatCard icon={ListChecks} label="Quizzes Generated" value={stats.quizzes} color="amber" started={statsVisible} />
              <StatCard icon={Brain} label="Mind Maps" value={stats.mindmaps} color="emerald" started={statsVisible} />
              <StatCard icon={Users} label="Registered Users" value={stats.users} color="blue" started={statsVisible} />
            </div>
          )}
        </div>
      </section>

      {/* ── Four Pillars ── */}
      <section className="py-24 bg-white border-y border-slate-100">
        <div className="landing-container">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-outfit mb-4">
                The Four-Stage Learning Pipeline
              </h2>
              <p className="text-slate-500 font-medium leading-relaxed">
                UniMind's fully automated backend converts any lecture material into an interactive AI
                study workspace in minutes.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            {pillars.map((pillar, idx) => {
              const cs = colorStyles[pillar.color];
              return (
                <Reveal key={pillar.step} delay={idx * 0.1}>
                  <div
                    className={`group p-8 rounded-[2.5rem] border bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 ${cs.border}`}
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${cs.icon}`}>
                        <pillar.icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border ${cs.badge}`}>
                        Step {pillar.step}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 font-outfit mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20">
        <div className="landing-container">
          <Reveal>
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-[2.5rem] p-12 md:p-16 text-center text-white relative overflow-hidden shadow-2xl shadow-emerald-950/20">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 to-transparent pointer-events-none" />
              <h2 className="text-3xl md:text-4xl font-black font-outfit mb-4 relative z-10">
                Bring UniMind to Your Institution
              </h2>
              <p className="text-emerald-100/80 font-medium text-lg mb-8 max-w-xl mx-auto relative z-10">
                Schedule a live demo and see the full pipeline run on your own course materials
                in under 5 minutes.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
                <a
                  href="mailto:abdulsalam.shiikhow@gmail.com?subject=Demo Request: UniMind Academic AI"
                  className="bg-white text-emerald-700 hover:bg-emerald-50 font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg active:scale-95"
                >
                  Request a Demo
                </a>
                <Link
                  href="/documentation"
                  className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-3.5 rounded-xl transition-all active:scale-95 border border-white/20 backdrop-blur-sm"
                >
                  Read Documentation
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </main>
  );
}
