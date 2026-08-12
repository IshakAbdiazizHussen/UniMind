"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { Brain, Lock, CheckCircle2 } from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "./Reveal";
import { motion } from "framer-motion";
import {
  SummaryMockup, QuizMockup, QAMockup,
  MindMapMockup, VideosMockup, PackageMockup
} from "./FeatureMockups";

const features = [
  {
    num: "1",
    title: "Structured Chapter Summaries",
    desc: "Convert uploaded lecture PDFs into clean overviews, key concepts, definitions, and important points for faster revision.",
    mockup: <SummaryMockup />,
  },
  {
    num: "2",
    title: "Practice Quizzes from the Chapter",
    desc: "Generate multiple-choice checks that help students test understanding while staying aligned to the uploaded material.",
    mockup: <QuizMockup />,
  },
  {
    num: "3",
    title: "Chapter-Grounded Q&A",
    desc: "Students can ask questions with answers retrieved from course chunks, summaries, and evidence instead of open-web guesswork.",
    mockup: <QAMockup />,
  },
  {
    num: "4",
    title: "Interactive Mind Maps",
    desc: "Reveal relationships between core topics, supporting ideas, and examples in a visual map students can explore.",
    mockup: <MindMapMockup />,
  },
  {
    num: "5",
    title: "Curated Learning Videos",
    desc: "Recommend relevant videos based on extracted chapter topics, giving students a guided path beyond the PDF.",
    mockup: <VideosMockup />,
  },
  {
    num: "6",
    title: "Shareable Learning Packages",
    desc: "Publish the original PDF, summary, quiz, mind map, videos, and AI chat into one secure workspace link for the class.",
    mockup: <PackageMockup />,
  },
];

type Line = { x1: number; y1: number; x2: number; y2: number; dotX: number; dotY: number };

export const Features = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const brainRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [svgSize, setSvgSize] = useState({ w: 0, h: 0 });

  const computeLines = useCallback(() => {
    if (!gridRef.current || !brainRef.current) return;

    const gridRect = gridRef.current.getBoundingClientRect();
    const brainRect = brainRef.current.getBoundingClientRect();

    const brainCX = brainRect.left + brainRect.width / 2 - gridRect.left;
    const brainCY = brainRect.top + brainRect.height / 2 - gridRect.top;

    const newLines: Line[] = [];

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const row = Math.floor(i / 2); // 0, 1, 2

      let dotX: number;
      let dotY: number;

      if (row === 0) {
        // Top row → connect from bottom-center
        dotX = r.left + r.width / 2 - gridRect.left;
        dotY = r.bottom - gridRect.top;
      } else if (row === 2) {
        // Bottom row → connect from top-center
        dotX = r.left + r.width / 2 - gridRect.left;
        dotY = r.top - gridRect.top;
      } else {
        // Middle row → connect from inner horizontal edge (toward brain)
        const isLeft = i % 2 === 0;
        dotX = isLeft ? r.right - gridRect.left : r.left - gridRect.left;
        dotY = r.top + r.height / 2 - gridRect.top;
      }

      newLines.push({ x1: dotX, y1: dotY, x2: brainCX, y2: brainCY, dotX, dotY });
    });

    setSvgSize({ w: gridRect.width, h: gridRect.height });
    setLines(newLines);
  }, []);

  useEffect(() => {
    // Delay to let DOM settle after StaggerContainer animations
    const timer = setTimeout(computeLines, 400);
    const observer = new ResizeObserver(computeLines);
    if (gridRef.current) observer.observe(gridRef.current);
    window.addEventListener("resize", computeLines);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", computeLines);
    };
  }, [computeLines]);

  return (
    <section id="features" className="section-padding bg-white relative overflow-hidden">
      <div className="landing-container relative">

        {/* ── Header ── */}
        <Reveal>
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-5 border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              UniMind Features
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-4">
              Everything students need. <br />
              <span className="text-emerald-600">One verified learning workspace.</span>
            </h2>
            <p className="text-base text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
              UniMind transforms lecture PDFs into structured, interactive learning systems designed
              for{" "}
              <span className="text-slate-700 font-semibold">clarity</span>,{" "}
              <span className="text-slate-700 font-semibold">revision</span>, and{" "}
              <span className="text-slate-700 font-semibold">deeper understanding</span>.
            </p>
          </div>
        </Reveal>

        {/* ── Grid + Central Brain ── */}
        <div className="relative" ref={gridRef}>

          {/* Dynamic SVG connector lines — desktop only */}
          {svgSize.w > 0 && (
            <svg
              className="absolute inset-0 pointer-events-none hidden lg:block z-10"
              width={svgSize.w}
              height={svgSize.h}
              viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
              fill="none"
            >
              <defs>
                <marker id="dot-marker" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="6" markerHeight="6">
                  <circle cx="3" cy="3" r="2.5" fill="#10b981" />
                </marker>
              </defs>
              {lines.map((l, i) => (
                <g key={i}>
                  {/* dashed connector line */}
                  <motion.line
                    x1={l.x1} y1={l.y1}
                    x2={l.x2} y2={l.y2}
                    stroke="#d1fae5"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                    animate={{ strokeDashoffset: [0, -20] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                  {/* pulsing dot at card edge */}
                  <motion.circle
                    cx={l.dotX}
                    cy={l.dotY}
                    r="4"
                    fill="#10b981"
                    animate={{ opacity: [0.4, 1, 0.4], r: [3, 5, 3] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                  />
                </g>
              ))}
            </svg>
          )}

          {/* Central brain hub — desktop only, sits in the gap between columns */}
          <div className="hidden lg:flex absolute inset-0 items-center justify-center pointer-events-none z-20">
            <motion.div
              ref={brainRef}
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-16 h-16 rounded-full bg-white border-2 border-emerald-100 shadow-2xl flex items-center justify-center"
            >
              <Brain className="w-8 h-8 text-emerald-600 relative z-10" />
              {/* Spinning ring */}
              <div
                className="absolute inset-0 rounded-full border-t-2 border-emerald-400/40 animate-spin"
                style={{ animationDuration: "6s" }}
              />
              {/* Outer ring */}
              <div
                className="absolute inset-[-8px] rounded-full border border-emerald-100/60 animate-spin"
                style={{ animationDuration: "11s", animationDirection: "reverse" }}
              />
            </motion.div>
          </div>

          {/* Feature cards */}
          <StaggerContainer>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-x-44 lg:gap-y-5 relative z-0">
              {features.map((f, i) => (
                <StaggerItem key={f.num}>
                  <div
                    ref={(el) => { cardRefs.current[i] = el; }}
                    className="group bg-white rounded-2xl border border-slate-100 p-5 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5 transition-all duration-300 cursor-default"
                  >
                    {/* Card header */}
                    <div className="flex items-start gap-2.5 mb-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5">
                        {f.num}
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 leading-snug">{f.title}</h3>
                        <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">{f.desc}</p>
                      </div>
                    </div>

                    {/* Mockup */}
                    <div className="bg-slate-50/70 rounded-xl p-3 border border-slate-100 group-hover:border-emerald-100 transition-colors">
                      {f.mockup}
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </div>

        {/* ── Security footer ── */}
        <Reveal delay={0.4}>
          <div className="mt-10 rounded-2xl bg-slate-50 border border-slate-200 px-8 py-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-full bg-emerald-50/50 blur-[60px] -z-0" />
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-xl bg-white shadow border border-slate-100 flex items-center justify-center shrink-0">
                  <Lock className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-0.5">Private. Secure. Classroom Ready.</h3>
                  <p className="text-sm text-slate-500 font-medium">Every workspace is private by default. Share safely with your class and keep learning organized.</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 shrink-0">
                {["Secure links", "Access control", "Student-friendly", "Classroom collaboration"].map(item => (
                  <div key={item} className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
};
