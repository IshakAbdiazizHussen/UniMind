"use client";

import React from "react";
import { FileWarning, MessagesSquare, Clock3, ShieldCheck, XCircle, CheckCircle2, Zap, ArrowRight } from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "./Reveal";

const comparisonData = [
  {
    icon: FileWarning,
    title: "Static Course Material",
    problem: "Rich knowledge is trapped inside 50+ page PDFs and slide decks. Students struggle to find definitions or bridge concepts across chapters.",
    solution: "UniMind indexes your PDF, creating a structured knowledge base with instant summaries and interactive mind maps.",
    problemColor: "text-red-500",
    solutionColor: "text-emerald-600"
  },
  {
    icon: MessagesSquare,
    title: "Generic AI Hallucinations",
    problem: "Open-ended chat tools sound confident but often drift away from the teacher's specific context or provide inaccurate information.",
    solution: "Our Grounded AI layer anchors every response to your specific curriculum, citing page numbers and blocking off-topic queries.",
    problemColor: "text-amber-500",
    solutionColor: "text-emerald-600"
  },
  {
    icon: Clock3,
    title: "Fragmented Study Workflows",
    problem: "Students jump between different tools for reading, quizzing, and revision — breaking their focus and losing academic context.",
    solution: "One unified verified workspace. Everything from the original PDF to the practice quiz exists in one secure, teacher-approved link.",
    problemColor: "text-slate-400",
    solutionColor: "text-emerald-600"
  }
];

export const Problem = () => {
  return (
    <section className="section-padding bg-slate-50 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-white to-transparent pointer-events-none" />

      <div className="landing-container relative">
        {/* Section Header */}
        <Reveal>
          <div className="mx-auto max-w-3xl text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-red-700 text-xs font-bold mb-6 border border-red-100">
              <XCircle className="w-3.5 h-3.5" />
              The Academic Gap
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
              Higher Education is Rich. <br />
              <span className="text-slate-400">The Experience is Fragmented.</span>
            </h2>
            <p className="text-lg text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
              Traditional learning materials are stuck in the past. UniMind bridges the gap by turning
              static curriculum into structured, high-retention learning assets.
            </p>
          </div>
        </Reveal>

        {/* Comparison Grid */}
        <StaggerContainer>
          <div className="grid gap-12 lg:grid-cols-3">
            {comparisonData.map((item, idx) => (
              <StaggerItem key={idx}>
                <div className="flex flex-col h-full">
                  {/* Problem State */}
                  <div className="p-8 rounded-t-[2.5rem] bg-white border-x border-t border-slate-200 border-b-0 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] relative z-10">
                    <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 ${item.problemColor}`}>
                      <item.icon className="h-6 w-6" strokeWidth={2} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">{item.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed font-medium">
                      {item.problem}
                    </p>
                  </div>

                  {/* Transition Divider */}
                  <div className="flex items-center justify-center -my-3 relative z-20">
                    <div className="bg-emerald-600 rounded-full p-2.5 shadow-lg shadow-emerald-900/20">
                      <Zap className="w-5 h-5 text-white" fill="white" />
                    </div>
                  </div>

                  {/* Solution State */}
                  <div className="p-8 rounded-b-[2.5rem] bg-emerald-600 text-white shadow-xl shadow-emerald-900/10 relative z-10 hover:-translate-y-1 transition-transform cursor-default flex-1">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">The UniMind Way</p>
                    </div>
                    <p className="text-[15px] leading-relaxed font-semibold">
                      {item.solution}
                    </p>
                    <div className="mt-6 flex items-center gap-2 text-xs font-bold text-emerald-200">
                      <span>Explore Solution</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>

        {/* Bottom Trust Note */}
        <Reveal delay={0.4}>
          <div className="mt-20 flex flex-col md:flex-row items-center justify-center gap-8 text-center md:text-left">
            <div className="flex items-center gap-4 p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-emerald-600" strokeWidth={2} />
              </div>
              <div>
                <p className="text-slate-900 font-extrabold text-lg leading-tight">Institutional Integrity</p>
                <p className="text-sm text-slate-500 font-medium">Where teachers remain the final authority.</p>
              </div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
};
