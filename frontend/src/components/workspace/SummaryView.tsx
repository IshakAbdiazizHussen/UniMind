"use client";

import { CheckCircle2, AlertCircle, BookOpen, FileText, Lightbulb, Brain, Download, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { generateSummaryPdf } from "@/lib/pdf-generator";

type SummaryData = {
  overview: string;
  key_concepts: Array<{ term: string; explanation: string }>;
  important_points: string[];
  definitions: Array<{ term: string; definition: string }>;
};

type SummaryViewProps = {
  summary: SummaryData;
  metadata: {
    chapterTitle: string;
    courseName: string;
    instructorName: string;
    semesterName: string;
  };
};

export function SummaryView({ summary, metadata }: SummaryViewProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    setIsGenerating(true);
    try {
      await generateSummaryPdf(summary, metadata);
    } catch (error) {
      console.error("PDF generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 pb-10 sm:space-y-8 lg:space-y-10"
    >
      {/* Header Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary sm:h-12 sm:w-12">
            <Download className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground sm:text-xl">Study Material</h3>
            <p className="text-sm text-muted-foreground">Download the professional summary below</p>
          </div>
        </div>
        
        <button
          onClick={handleDownload}
          disabled={isGenerating}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50 sm:w-auto"
        >
          {isGenerating ? (
            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {isGenerating ? "Processing..." : "Export Summary PDF"}
        </button>
      </div>

      {/* Overview Section */}
      <section className="relative overflow-hidden rounded-2xl border border-primary/10 bg-white p-5 shadow-sm transition-all hover:shadow-md sm:p-7 lg:p-9">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-primary/5 blur-[80px]" />
        <div className="mb-5 flex items-center gap-3 sm:mb-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-bold text-foreground sm:text-2xl">Executive Overview</h3>
        </div>
        <p className="text-base leading-7 text-muted-foreground sm:text-lg lg:text-xl lg:leading-9">
          {summary.overview}
        </p>
      </section>

      {/* Key Concepts Grid */}
      {summary.key_concepts.length > 0 && (
        <section className="space-y-4 sm:space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <Brain className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-foreground sm:text-2xl">Key Concepts</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
            {summary.key_concepts.map((concept, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -3 }}
                className="group rounded-2xl border border-border bg-white p-5 transition-all hover:border-primary/20 hover:shadow-md sm:p-6"
              >
                <div className="mb-5 h-1.5 w-12 rounded-full bg-primary/10 transition-all group-hover:w-20 group-hover:bg-primary" />
                <h4 className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-primary sm:text-sm">
                  {concept.term}
                </h4>
                <p className="text-sm leading-6 text-muted-foreground sm:text-base">
                  {concept.explanation}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Examples & Important Points */}
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        {summary.important_points.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                <Lightbulb className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-foreground sm:text-2xl">Critical Takeaways</h3>
            </div>
            <ul className="space-y-3">
              {summary.important_points.map((point, idx) => (
                <li key={idx} className="flex gap-3 rounded-2xl border border-border bg-white p-4 transition-all hover:bg-muted/30 sm:p-5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary/70" />
                  <span className="text-sm leading-6 text-muted-foreground sm:text-base">{point}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {summary.definitions.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-foreground sm:text-2xl">Core Definitions</h3>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm divide-y divide-border">
              {summary.definitions.map((def, idx) => (
                <div key={idx} className="p-5 transition-colors hover:bg-muted/30 sm:p-6">
                  <dt className="mb-2 text-base font-black text-foreground sm:text-lg">{def.term}</dt>
                  <dd className="text-sm leading-6 text-muted-foreground sm:text-base">{def.definition}</dd>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Study Strategy */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg shadow-slate-900/20 sm:p-8 lg:p-10">
        <div className="absolute right-0 bottom-0 opacity-10 blur-2xl">
          <Sparkles className="h-64 w-64 translate-x-20 translate-y-20" />
        </div>
        <div className="relative z-10">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold sm:text-2xl">Academic Strategy</h3>
          </div>
          <p className="max-w-4xl text-base font-medium leading-7 text-slate-300 sm:text-lg lg:text-xl lg:leading-9">
            Focus on the relationships between the core concepts. Understanding how "Concept A" leads to "Concept B" is more important than memorizing definitions in isolation.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary sm:text-sm">
            <Sparkles className="h-4 w-4" />
            AI-Optimized Revision Path
          </div>
        </div>
      </section>
    </motion.div>
  );
}
