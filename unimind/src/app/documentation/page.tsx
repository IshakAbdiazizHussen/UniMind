"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Reveal } from "@/components/landing/Reveal";
import { 
  ArrowLeft, BookOpen, GraduationCap, Brain, 
  Settings, UploadCloud, FileText, CheckCircle2, ChevronRight 
} from "lucide-react";
import Link from "next/link";

type DocSection = "teachers" | "students" | "tech";

export default function DocumentationPage() {
  const [activeTab, setActiveTab] = useState<DocSection>("teachers");

  return (
    <main className="min-h-screen bg-slate-50/50">
      <Navbar />

      {/* Header */}
      <section className="pt-32 pb-16 relative overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/20 to-blue-50/20 pointer-events-none" />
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
                <BookOpen className="w-3.5 h-3.5" />
                Comprehensive Platform Manual
              </span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 font-outfit mb-6">
                UniMind Documentation
              </h1>
              <p className="text-lg text-slate-500 font-medium leading-relaxed">
                Welcome to the UniMind platform guide. Whether you are an academic director, a course instructor, or a student, 
                our guides help you configure and maximize teacher-grounded AI learning.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Main Documentation Area */}
      <section className="py-20">
        <div className="landing-container">
          <div className="grid lg:grid-cols-[250px_1fr] gap-12 items-start">
            
            {/* Left Nav Tabs */}
            <div className="flex flex-col gap-2 p-2 bg-white rounded-3xl border border-slate-100 shadow-sm">
              {[
                { id: "teachers", label: "Teacher Portal", icon: Settings },
                { id: "students", label: "Student Workspace", icon: GraduationCap },
                { id: "tech", label: "AI Architecture & Tech", icon: Brain }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as DocSection)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all text-left ${
                    activeTab === tab.id 
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/10" 
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Right Content Panels */}
            <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[500px]">
              
              {activeTab === "teachers" && (
                <Reveal>
                  <div>
                    <h2 className="text-3xl font-bold font-outfit text-slate-900 mb-6 flex items-center gap-3">
                      <Settings className="text-emerald-600" /> Instructor & Teacher Portal
                    </h2>
                    
                    <p className="text-slate-500 font-medium leading-relaxed mb-8">
                      The Instructor Portal allows professors, teaching assistants, and course directors to organize study 
                      environments. Everything starts with verified lecture materials, ensuring students study the exact approved source curriculum.
                    </p>

                    <div className="space-y-8">
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-black text-sm flex items-center justify-center shrink-0 mt-1">1</div>
                        <div>
                          <h4 className="text-lg font-bold text-slate-900 mb-2 font-outfit">Define Faculty & Semesters</h4>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">
                            Organize your teaching structure by registering your official university departments (e.g., Computer Science Faculty) 
                            and semester timelines.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-black text-sm flex items-center justify-center shrink-0 mt-1">2</div>
                        <div>
                          <h4 className="text-lg font-bold text-slate-900 mb-2 font-outfit">Create Course Templates & Instances</h4>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">
                            Establish general course descriptions, and map individual active instances. This isolates enrollments 
                            so each class gets its own secure, unique workspace.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-black text-sm flex items-center justify-center shrink-0 mt-1">3</div>
                        <div>
                          <h4 className="text-lg font-bold text-slate-900 mb-2 font-outfit">Upload Lecture Chapters</h4>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">
                            Upload PDFs, lecture slides, or textbooks. The backend pipeline converts them into structured semantic 
                            chunks, creating a localized vector mapping specifically representing your class.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-black text-sm flex items-center justify-center shrink-0 mt-1">4</div>
                        <div>
                          <h4 className="text-lg font-bold text-slate-900 mb-2 font-outfit">Audit study tools & share invite packages</h4>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">
                            Review AI-generated summaries, quizzes, and mind maps. Generate secure sharing links or WhatsApp study packages 
                            to onboard student rosters in seconds.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )}

              {activeTab === "students" && (
                <Reveal>
                  <div>
                    <h2 className="text-3xl font-bold font-outfit text-slate-900 mb-6 flex items-center gap-3">
                      <GraduationCap className="text-emerald-600" /> Student Learning Workspace
                    </h2>
                    
                    <p className="text-slate-500 font-medium leading-relaxed mb-8">
                      The Student Workspace is designed to promote active retention, deep integration of materials, 
                      and efficient revisions. No shortcuts, just better comprehension.
                    </p>

                    <div className="grid md:grid-cols-2 gap-6">
                      {[
                        {
                          title: "Grounded Summary Guides",
                          desc: "Read high-density, structured chapter outlines explaining key definitions, theories, and concepts derived strictly from the lecture."
                        },
                        {
                          title: "Interactive Mind Maps",
                          desc: "Explore visual knowledge trees linking core educational nodes. Visual learning reinforces memory maps and relational understanding."
                        },
                        {
                          title: "Active Recall Quizzing",
                          desc: "Engage with dynamically adjusted multiple-choice quizzes complete with immediate explanations referencing specific source pages."
                        },
                        {
                          title: "Verified RAG Chat",
                          desc: "Query the course materials via a secured AI chat. Every single response provides highlighted source evidence, so you can cross-reference slides easily."
                        }
                      ].map((item, idx) => (
                        <div key={idx} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-3" />
                          <h4 className="font-bold text-slate-900 mb-1 font-outfit">{item.title}</h4>
                          <p className="text-xs text-slate-500 font-semibold leading-relaxed">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}

              {activeTab === "tech" && (
                <Reveal>
                  <div>
                    <h2 className="text-3xl font-bold font-outfit text-slate-900 mb-6 flex items-center gap-3">
                      <Brain className="text-emerald-600" /> Platform AI & Embedding Architecture
                    </h2>
                    
                    <p className="text-slate-500 font-medium leading-relaxed mb-8">
                      UniMind combines a robust NestJS orchestrator with specialized python microservices for state-of-the-art chunking, 
                      semantic search, and advanced language models.
                    </p>

                    <div className="space-y-6">
                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <h4 className="font-bold text-slate-950 mb-2 font-outfit">Retrieval-Augmented Generation (RAG)</h4>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                          We chunk lecture materials semantics-first (avoiding arbitrary word limits) and generate high-fidelity 
                          1536-dimension embeddings. These are queried in real-time using cosine similarity index inside pgvector. 
                          Only relevant contexts are piped to AI generators, ensuring absolute source grounding and eliminating general hallucinations.
                        </p>
                      </div>

                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <h4 className="font-bold text-slate-950 mb-2 font-outfit">Dual Engine & Local Quota Fallbacks</h4>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                          To maintain operational reliability under heavy institutional load, our FastAPI coordinator supports dual-path pipelines. 
                          If global API quotas are exceeded, the platform seamlessly switches to local summarization, quiz parsing, and topic extraction fallbacks 
                          without interrupting student workflows.
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )}

            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
