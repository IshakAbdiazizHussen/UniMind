"use client";

import React from "react";
import {
  ShieldCheck, BookOpen, CheckCircle2, Lock, FileText,
  Network, Eye, UserCheck, BadgeCheck, Layers, ArrowRight,
  ChevronRight, Database, Search, Zap, GraduationCap,
} from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "./Reveal";

/* ── Retrieval Pipeline Diagram ──────────────────────────── */
const RetrievalPipeline = () => (
  <div className="w-full rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">Retrieval Pipeline</p>
    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-2">
      {[
        { icon: FileText, label: "PDF Upload", color: "bg-red-50 text-red-600 border-red-100" },
        { icon: Layers, label: "Chunking", color: "bg-slate-50 text-slate-600 border-slate-200" },
        { icon: Database, label: "Embeddings", color: "bg-blue-50 text-blue-600 border-blue-100" },
        { icon: Search, label: "Retrieval", color: "bg-violet-50 text-violet-600 border-violet-100" },
        { icon: BadgeCheck, label: "Verified Answer", color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
      ].map(({ icon: Icon, label, color }, i, arr) => (
        <React.Fragment key={label}>
          <div className={`w-full md:flex-1 flex flex-col items-center gap-1.5 border rounded-xl py-3 px-1 transition-transform hover:scale-105 cursor-default ${color}`}>
            <Icon className="w-4 h-4" strokeWidth={1.8} />
            <span className="text-[8px] font-bold text-center leading-tight">{label}</span>
          </div>
          {i < arr.length - 1 && (
            <div className="shrink-0 flex md:flex-col items-center justify-center my-1 md:my-0">
              {/* Desktop horizontal flow */}
              <div className="hidden md:block w-5 h-px bg-slate-300" />
              <div className="hidden md:block w-1 h-1 rounded-full bg-emerald-400 -mt-0.5" />
              
              {/* Mobile vertical flow */}
              <div className="block md:hidden w-px h-4 bg-slate-300" />
              <div className="block md:hidden w-1 h-1 rounded-full bg-emerald-400 -ml-0.5" />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
    {/* Grounded answer preview */}
    <div className="mt-4 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
      <div className="flex items-start gap-2">
        <div className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
          <Zap className="w-2.5 h-2.5 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex-1">
          <p className="text-[10px] text-emerald-900 font-medium leading-relaxed mb-1.5">
            Gravitational potential energy is the energy stored due to position in a field — directly from{" "}
            <span className="font-bold bg-emerald-200/60 px-1 py-0.5 rounded">Chapter 3, p. 12</span>.
          </p>
          <div className="flex gap-1.5">
            {["Summary · p.3", "Lecture.pdf · p.12"].map((s) => (
              <span key={s} className="text-[8px] font-semibold bg-white border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded-full">{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ── Teacher Approval Dashboard ──────────────────────────── */
const ApprovalDashboard = () => (
  <div className="w-full rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center">
          <UserCheck className="w-3.5 h-3.5 text-white" strokeWidth={2} />
        </div>
        <p className="text-[11px] font-bold text-slate-700">Instructor Review</p>
      </div>
      <span className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full">2 Pending</span>
    </div>
    <div className="space-y-2 mb-4">
      {[
        { title: "Chapter 1 — Summary", status: "approved", time: "Approved 2h ago" },
        { title: "Chapter 1 — Quiz (10 Qs)", status: "approved", time: "Approved 2h ago" },
        { title: "Chapter 2 — Mind Map", status: "pending", time: "Awaiting review" },
        { title: "Chapter 2 — Q&A Context", status: "pending", time: "Awaiting review" },
      ].map(({ title, status, time }) => (
        <div key={title} className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 transition-colors hover:bg-white hover:shadow-sm cursor-default group">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-2 h-2 rounded-full shrink-0 ${status === "approved" ? "bg-emerald-500" : "bg-amber-400 group-hover:animate-pulse"}`} />
            <span className="text-[10px] font-semibold text-slate-700 truncate">{title}</span>
          </div>
          <span className={`text-[8px] font-medium shrink-0 ml-2 ${status === "approved" ? "text-emerald-600" : "text-amber-600"}`}>{time}</span>
        </div>
      ))}
    </div>
    <div className="flex gap-2">
      <button className="flex-1 bg-emerald-600 text-white text-[10px] font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 hover:bg-emerald-700 transition-colors">
        <CheckCircle2 className="w-3 h-3" strokeWidth={2.5} />Approve & Publish
      </button>
      <button className="flex-1 bg-slate-100 text-slate-600 text-[10px] font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 hover:bg-slate-200 transition-colors">
        <Eye className="w-3 h-3" strokeWidth={2} />Review First
      </button>
    </div>
  </div>
);

/* ── Grounded Answer Card ─────────────────────────────────── */
const GroundedAnswerCard = () => (
  <div className="w-full rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
    <div className="flex items-center gap-2 mb-3">
      <div className="w-5 h-5 rounded-md bg-emerald-600 flex items-center justify-center">
        <BookOpen className="w-3 h-3 text-white" strokeWidth={2.5} />
      </div>
      <p className="text-[11px] font-bold text-slate-700">Grounded Response</p>
      <div className="ml-auto flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="text-[8px] font-bold text-emerald-700">Source-Verified</span>
      </div>
    </div>
    {/* Knowledge boundary visual */}
    <div className="relative bg-slate-50 rounded-xl p-3 mb-3 border border-slate-100 overflow-hidden group">
      <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-2">Chapter Knowledge Boundary</p>
      <div className="flex flex-wrap gap-1.5">
        {["Newton's Laws", "Kinematics", "Force Diagrams", "GPE & KE", "Momentum", "Wave Motion", "Thermodynamics"].map((tag, i) => (
          <span key={tag} className={`text-[8px] font-semibold px-2 py-1 rounded-lg border transition-all ${i < 5 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-slate-100 border-slate-200 text-slate-400"}`}>
            {i < 5 ? "✓ " : "○ "}{tag}
          </span>
        ))}
      </div>
      <p className="text-[7px] text-slate-400 font-medium mt-2">Answers only use ✓ verified chapter content</p>
    </div>
    {/* Anti-hallucination indicator */}
    <div className="flex items-center gap-2 px-3 py-2 bg-slate-900 rounded-xl">
      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={1.8} />
      <div>
        <p className="text-[9px] font-bold text-white">Hallucination Guard Active</p>
        <p className="text-[8px] text-slate-400 font-medium">Response blocked: topic not in chapter material</p>
      </div>
    </div>
  </div>
);

/* ── Secure Workspace Card ────────────────────────────────── */
const SecureWorkspaceCard = () => (
  <div className="w-full rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <Lock className="w-4 h-4 text-slate-600" strokeWidth={1.8} />
        <p className="text-[11px] font-bold text-slate-700">Published Workspace</p>
      </div>
      <span className="text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">🔒 Protected</span>
    </div>
    <div className="space-y-1.5 mb-3">
      {[
        { label: "Chapter PDF", badge: "Original", color: "bg-red-50 text-red-600" },
        { label: "AI Summary", badge: "Verified", color: "bg-emerald-50 text-emerald-700" },
        { label: "Practice Quiz", badge: "Approved", color: "bg-blue-50 text-blue-700" },
        { label: "AI Chat Context", badge: "Instructor-set", color: "bg-violet-50 text-violet-700" },
      ].map(({ label, badge, color }) => (
        <div key={label} className="flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl hover:bg-white hover:shadow-sm transition-all cursor-default">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold text-slate-700">{label}</span>
          </div>
          <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${color}`}>{badge}</span>
        </div>
      ))}
    </div>
    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl group cursor-pointer hover:border-emerald-200 transition-colors">
      <Lock className="w-3 h-3 text-slate-400 shrink-0 group-hover:text-emerald-500 transition-colors" />
      <span className="text-[9px] text-slate-500 font-medium flex-1 truncate">unimind.ai/w/phy101-ch1</span>
      <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-all">Copy Link</span>
    </div>
  </div>
);

/* ── Trust Pillars ────────────────────────────────────────── */
const pillars = [
  {
    icon: Database,
    title: "Retrieval-Based AI",
    description: "Answers are retrieved exclusively from uploaded course chapters and indexed learning materials — never the open web.",
    tag: "RAG Architecture",
    tagColor: "bg-blue-50 text-blue-700 border-blue-100",
    iconBg: "bg-blue-600",
  },
  {
    icon: UserCheck,
    title: "Instructor-Controlled",
    description: "Teachers generate, review, and approve every resource before it reaches students. Full authority stays with the educator.",
    tag: "Role-Based Access",
    tagColor: "bg-violet-50 text-violet-700 border-violet-100",
    iconBg: "bg-violet-600",
  },
  {
    icon: ShieldCheck,
    title: "Grounded Answers",
    description: "Every AI response is anchored to the chapter workspace with cited evidence. Topics outside the material are blocked.",
    tag: "Hallucination Guard",
    tagColor: "bg-emerald-50 text-emerald-700 border-emerald-100",
    iconBg: "bg-emerald-600",
  },
  {
    icon: GraduationCap,
    title: "Academic Reliability",
    description: "Built for university workflows where accuracy, structured review, and institutional accountability define the standard.",
    tag: "University-Grade",
    tagColor: "bg-slate-100 text-slate-700 border-slate-200",
    iconBg: "bg-slate-800",
  },
  {
    icon: BadgeCheck,
    title: "Verified Content Only",
    description: "Only uploaded, AI-generated, and teacher-approved chapter resources are ever shared through a class workspace link.",
    tag: "Approval Pipeline",
    tagColor: "bg-amber-50 text-amber-700 border-amber-100",
    iconBg: "bg-amber-500",
  },
];

/* ── Main Section ─────────────────────────────────────────── */
export const Trust = () => {
  return (
    <section id="trust" className="section-padding bg-slate-50 overflow-hidden">
      <div className="landing-container">

        {/* Header */}
        <Reveal>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-6 border border-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
              Academic Integrity Layer
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-5">
              AI Students Can{" "}
              <span className="text-emerald-600">Actually Trust</span>
            </h2>
            <p className="text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto font-medium">
              UniMind keeps every answer tied to verified course material and gives teachers final authority before resources reach the classroom.
            </p>
          </div>
        </Reveal>

        {/* Top asymmetric grid: pipeline (large) + approval (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 mb-6">
          {/* Left: Retrieval Pipeline */}
          <Reveal>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-500 group">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Database className="w-4 h-4 text-white" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Feature 01</p>
                  <h3 className="text-lg font-extrabold text-slate-900">Retrieval-Based AI</h3>
                </div>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">
                Answers retrieved from uploaded course chapters and indexed materials — never the open web.
              </p>
              <RetrievalPipeline />
            </div>
          </Reveal>

          {/* Right: Instructor Approval */}
          <Reveal delay={0.2}>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-500 group">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UserCheck className="w-4 h-4 text-white" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Feature 02</p>
                  <h3 className="text-lg font-extrabold text-slate-900">Instructor-Controlled</h3>
                </div>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">
                Teachers review and approve every AI-generated resource before it reaches students.
              </p>
              <ApprovalDashboard />
            </div>
          </Reveal>
        </div>

        {/* Middle grid: grounded answers (left) + secure workspace (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6 mb-12">
          {/* Grounded Answers */}
          <Reveal>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-500 group">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-4 h-4 text-white" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Feature 03</p>
                  <h3 className="text-lg font-extrabold text-slate-900">Grounded Answers</h3>
                </div>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">
                Every response stays anchored to the chapter workspace. Topics outside course material are blocked.
              </p>
              <GroundedAnswerCard />
            </div>
          </Reveal>

          {/* Secure Workspace */}
          <Reveal delay={0.2}>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-500 group">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Lock className="w-4 h-4 text-white" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Feature 04</p>
                  <h3 className="text-lg font-extrabold text-slate-900">Verified Content Only</h3>
                </div>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">
                Only uploaded, AI-generated, and teacher-approved resources are shared through the class workspace.
              </p>
              <SecureWorkspaceCard />
            </div>
          </Reveal>
        </div>

        {/* Bottom: 5 pillars strip */}
        <StaggerContainer>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {pillars.map((p) => (
              <StaggerItem key={p.title}>
                <div
                  className="h-full group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-emerald-100 transition-all duration-300"
                >
                  <div className={`w-9 h-9 rounded-xl ${p.iconBg} flex items-center justify-center mb-4 transition-transform group-hover:rotate-12`}>
                    <p.icon className="w-4.5 h-4.5 text-white" strokeWidth={1.8} />
                  </div>
                  <span className={`inline-block text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-3 ${p.tagColor}`}>
                    {p.tag}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900 mb-2 leading-snug">{p.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{p.description}</p>
                </div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>

        {/* Bottom CTA strip */}
        <Reveal delay={0.6}>
          <div className="mt-12 rounded-[2.5rem] bg-slate-900 px-10 py-10 flex flex-col lg:flex-row items-center justify-between gap-10 relative overflow-hidden group">
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.1),transparent_50%)]" />
            
            <div className="relative z-10 text-center lg:text-left">
              <p className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] mb-3">Institutional Grade</p>
              <h3 className="text-3xl font-extrabold text-white mb-3">
                Built for real academic environments.
              </h3>
              <p className="text-slate-400 font-medium text-lg max-w-xl">
                Where correctness, review, and trust define the standard for every student interaction.
              </p>
            </div>
            
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 shrink-0">
              <div className="flex items-center -space-x-2">
                {[ShieldCheck, BadgeCheck, GraduationCap, Lock].map((Icon, i) => (
                  <div key={i} className="w-11 h-11 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm flex items-center justify-center transition-transform hover:-translate-y-1 hover:z-10">
                    <Icon className="w-5 h-5 text-emerald-400" strokeWidth={1.8} />
                  </div>
                ))}
              </div>
              <button className="flex items-center gap-2 bg-emerald-600 text-white text-base font-extrabold px-8 py-4 rounded-2xl hover:bg-emerald-500 hover:shadow-[0_20px_40px_-10px_rgba(16,185,129,0.4)] transition-all group/btn">
                See How It Works
                <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
};
