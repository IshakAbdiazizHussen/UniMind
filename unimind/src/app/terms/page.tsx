"use client";

import React from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Reveal } from "@/components/landing/Reveal";
import { FileText, ArrowLeft, BookOpen, AlertTriangle, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50/50">
      <Navbar />

      {/* Header */}
      <section className="pt-32 pb-20 relative overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/20 to-slate-50/20 pointer-events-none" />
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
                <FileText className="w-3.5 h-3.5" />
                Student & Faculty Agreement
              </span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 font-outfit mb-6">
                Terms of Service
              </h1>
              <p className="text-lg text-slate-500 font-medium leading-relaxed">
                Learn about the guidelines, academic honesty parameters, and operational terms governing the use of the UniMind platform.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Terms Content */}
      <section className="py-20">
        <div className="landing-container">
          <div className="grid lg:grid-cols-[1fr_2.5fr] gap-16">
            
            {/* Sidebar Alerts */}
            <div className="space-y-6">
              <Reveal>
                <div className="p-6 bg-amber-50 rounded-3xl border border-amber-200/50">
                  <div className="flex items-center gap-2 mb-4 text-amber-800">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <h3 className="font-bold font-outfit text-sm uppercase tracking-wider">Academic Integrity</h3>
                  </div>
                  <p className="text-sm font-medium text-amber-700/95 leading-relaxed">
                    UniMind is strictly designed to build conceptual clarity and enhance active recall. 
                    It must not be utilized to automate homework assignments or cheat during evaluations.
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Terms Articles */}
            <div className="space-y-12 bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <Reveal delay={0.1}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">1. Acceptance of Terms</h2>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    By registering an account with UniMind, whether as a student or instructor, you agree to comply with 
                    and be bound by these operational terms. Institutional licenses are subject to additional service level 
                    agreements negotiated directly with departments or universities.
                  </p>
                </div>
              </Reveal>

              <hr className="border-slate-100" />

              <Reveal delay={0.15}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">2. Account Registration & Roles</h2>
                  <p className="text-slate-500 font-medium leading-relaxed mb-4">
                    UniMind operates via clear verified roles:
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-500 font-medium">
                    <li><strong className="text-slate-800">Instructors:</strong> Authorized to create course instances, upload verified lecture slides, adjust quiz templates, and monitor student workspace usage parameters.</li>
                    <li><strong className="text-slate-800">Students:</strong> Authorized to review dynamic mind maps, practice active recall quizzes, generate grounded answers via our RAG module, and share active study packages.</li>
                  </ul>
                </div>
              </Reveal>

              <hr className="border-slate-100" />

              <Reveal delay={0.2}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">3. Honest Learning & AI Usage Guidelines</h2>
                  <p className="text-slate-500 font-medium leading-relaxed mb-4">
                    Our educational layer is specifically constructed to facilitate retention and comprehension. Users agree:
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-500 font-medium">
                    <li>To never input materials that they do not possess educational or sharing rights for.</li>
                    <li>To utilize generated quizzes and mind maps strictly as revision aids.</li>
                    <li>To respect the verified source indicators provided in the student workspace and avoid passing off AI summaries as original work.</li>
                  </ul>
                </div>
              </Reveal>

              <hr className="border-slate-100" />

              <Reveal delay={0.25}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">4. System Integrity & Quota Limits</h2>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    UniMind employs multi-layered API setups and local fallbacks to manage computational integrity. Automated scrapers, reverse-engineering 
                    of the RAG mechanisms, or attempts to disrupt operations are strictly prohibited and will result in immediate institutional suspension.
                  </p>
                </div>
              </Reveal>
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
