"use client";

import React from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Reveal } from "@/components/landing/Reveal";
import { Brain, Heart, GraduationCap, ShieldCheck, ArrowLeft, Target, Globe } from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50/50">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 relative overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/30 to-blue-50/30 pointer-events-none" />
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
                <Brain className="w-3.5 h-3.5" />
                Our Story & Mission
              </span>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 font-outfit mb-6 leading-tight">
                Bridging the Gap Between <span className="text-emerald-600">Static Content</span> and Deep Understanding.
              </h1>
              <p className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed">
                UniMind was founded on a simple premise: education shouldn't be passive, and AI study tools shouldn't hallucinate. 
                We created the world's first teacher-grounded AI learning workspace.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision Cards */}
      <section className="py-24">
        <div className="landing-container">
          <div className="grid md:grid-cols-2 gap-8">
            <Reveal delay={0.1}>
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden h-full">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-8">
                  <Target className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 font-outfit">Our Purpose</h3>
                <p className="text-slate-500 leading-relaxed font-medium">
                  We empower universities and educators to build a secure, structured AI companion layer over their curriculum. 
                  Unlike generic AI chatbots that encourage cutting corners or output false information, UniMind is designed to 
                  actively teach, test, and guide students through active recall and structured synthesis.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden h-full">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-8">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 font-outfit">Our Vision</h3>
                <p className="text-slate-500 leading-relaxed font-medium">
                  We envision a future where high-quality academic instruction and personalized AI alignment work hand-in-hand. 
                  By preserving the authority of the instructor and the verified nature of course slides, we help student communities 
                  worldwide master complex concepts while fully respecting academic integrity.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 bg-white border-y border-slate-100">
        <div className="landing-container">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-outfit mb-4">
                The Principles That Guide Us
              </h2>
              <p className="text-slate-500 font-medium">
                UniMind is built on rigorous academic standards, technical excellence, and user trust.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ShieldCheck,
                title: "Absolute Grounding",
                desc: "No hallucinated answers. Every single concept, query response, and quiz question is derived directly from user-uploaded materials.",
                color: "emerald"
              },
              {
                icon: GraduationCap,
                title: "Deep Active Recall",
                desc: "We focus on real retention. Quizzes, summaries, interactive mind maps, and structured chats are engineered to optimize learning outcomes.",
                color: "blue"
              },
              {
                icon: Heart,
                title: "Teacher First",
                desc: "We preserve instructor authority. Educators can customize slides, audit generated study packages, and fully control student access.",
                color: "rose"
              }
            ].map((value, idx) => (
              <Reveal key={value.title} delay={idx * 0.1}>
                <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all duration-300">
                  <div className={`w-12 h-12 rounded-xl mb-6 flex items-center justify-center ${
                    value.color === "emerald" ? "bg-emerald-50 text-emerald-600" :
                    value.color === "blue" ? "bg-blue-50 text-blue-600" : "bg-rose-50 text-rose-600"
                  }`}>
                    <value.icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2 font-outfit">{value.title}</h4>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">{value.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Impact Footer Banner */}
      <section className="py-20 bg-slate-900 relative overflow-hidden text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/40 to-blue-900/40 pointer-events-none" />
        <div className="landing-container relative z-10 text-center max-w-3xl">
          <Reveal>
            <h2 className="text-3xl md:text-5xl font-black font-outfit mb-6">
              Ready to Upgrade Your Institution?
            </h2>
            <p className="text-emerald-200/80 font-medium text-lg mb-8 leading-relaxed">
              Join leading academic departments utilizing UniMind's teacher-grounded AI learning layers.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="mailto:abdulsalam.shiikhow@gmail.com?subject=Demo Request: UniMind Academic AI"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-950/20 active:scale-95"
              >
                Request a Demo
              </a>
              <Link
                href="/documentation"
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-3.5 rounded-xl transition-all active:scale-95 border border-white/10 backdrop-blur-sm"
              >
                Read Documentation
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </main>
  );
}
