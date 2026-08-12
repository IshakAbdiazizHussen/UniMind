"use client";

import React from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Reveal } from "@/components/landing/Reveal";
import { ShieldCheck, ArrowLeft, Lock, FileText, Server, EyeOff } from "lucide-react";
import Link from "next/link";

export default function PrivacyPage() {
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
                <ShieldCheck className="w-3.5 h-3.5" />
                Institutional Data Security
              </span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 font-outfit mb-6">
                Privacy Policy & Trust System
              </h1>
              <p className="text-lg text-slate-500 font-medium leading-relaxed">
                We believe that learning materials and student information must remain secure. Discover how UniMind protects 
                your data, respects intellectual property, and ensures absolute compliance.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Main content body */}
      <section className="py-20">
        <div className="landing-container">
          <div className="grid lg:grid-cols-[1fr_2.5fr] gap-16">
            
            {/* Sidebar quick facts */}
            <div className="space-y-6">
              <Reveal>
                <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-900 mb-4 font-outfit text-sm uppercase tracking-wider">Security Quick Facts</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <Lock className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                      <span className="text-sm font-semibold text-slate-600">FERPA & GDPR aligned architecture</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Server className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                      <span className="text-sm font-semibold text-slate-600">Secure isolated PostgreSQL vector store</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <EyeOff className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                      <span className="text-sm font-semibold text-slate-600">No public AI training on course data</span>
                    </li>
                  </ul>
                </div>
              </Reveal>
            </div>

            {/* Core Privacy Details */}
            <div className="space-y-12 bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <Reveal delay={0.1}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">1. Data Ownership</h2>
                  <p className="text-slate-500 font-medium leading-relaxed mb-4">
                    All slides, lecture notes, syllabus items, and study documents uploaded to UniMind remain the absolute 
                    property of the instructor and the respective educational institution.
                  </p>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    UniMind does not sell, lease, share, or repurpose your course content. Files are parsed, chunked, and 
                    embedded solely to support dynamic summary generation, mapping, quizzing, and grounded query response (RAG) 
                    for students enrolled in the corresponding course.
                  </p>
                </div>
              </Reveal>

              <hr className="border-slate-100" />

              <Reveal delay={0.15}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">2. Vector Privacy & Secure AI Processing</h2>
                  <p className="text-slate-500 font-medium leading-relaxed mb-4">
                    Lecture files are converted into vector representations using industry-standard embedding models. These vectors are 
                    stored in a secure pgvector instance in our PostgreSQL database and are isolated at the tenant/faculty level.
                  </p>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    When answering student questions, we inject relevant chunks as verified context. We use APIs with zero-data-retention 
                    clauses, meaning your intellectual property is never utilized by public model providers to train future foundations.
                  </p>
                </div>
              </Reveal>

              <hr className="border-slate-100" />

              <Reveal delay={0.2}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">3. Academic & Student Privacy</h2>
                  <p className="text-slate-500 font-medium leading-relaxed mb-4">
                    We fully respect the Family Educational Rights and Privacy Act (FERPA) and General Data Protection Regulation (GDPR) guidelines:
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-500 font-medium">
                    <li>Student accounts only collect absolute bare minimum parameters (full name, email, role, faculty affiliation).</li>
                    <li>No behavioral tracking or browser monitoring tools are injected.</li>
                    <li>Students can request full deletion of their study summaries, history, and enrollment data at any time.</li>
                  </ul>
                </div>
              </Reveal>

              <hr className="border-slate-100" />

              <Reveal delay={0.25}>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 font-outfit mb-4">4. Direct Contact & Audits</h2>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    Institutions wishing to perform a data protection impact assessment (DPIA) or query our isolated hosting models can contact 
                    our technical team at <a href="mailto:abdulsalam.shiikhow@gmail.com" className="text-emerald-600 hover:underline">abdulsalam.shiikhow@gmail.com</a>.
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
