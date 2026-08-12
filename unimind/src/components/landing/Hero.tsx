"use client";

import React from "react";
import { Play, ArrowRight, Users } from "lucide-react";
import { DashboardMockup } from "./DashboardMockup";
import { motion } from "framer-motion";

export const Hero = () => {
  return (
    <section className="relative pt-[calc(var(--navbar-height)+4rem)] pb-20 bg-[#F0FDF4] overflow-hidden">
      
      {/* Subtle radial glow for depth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.6),transparent)] pointer-events-none" />

      <div className="relative landing-container flex flex-col lg:flex-row items-center gap-8 lg:gap-0">

        {/* ── Left: Text ──────────────────────────────── */}
        <motion.div 
          className="w-full lg:w-[480px] xl:w-[520px] shrink-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >

          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-8 border border-emerald-200/60 shadow-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Institutional Grade AI
          </motion.div>

          {/* Headline */}
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
            className="text-[2.75rem] md:text-[3.5rem] xl:text-[4rem] font-extrabold leading-[1.08] mb-6 text-slate-900 tracking-tight"
          >
            Trusted AI Learning {" "}
            <span className="text-emerald-600 italic">for Modern</span>{" "}
            Education
          </motion.h1>

          {/* Subtext */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="text-base text-slate-500 mb-10 leading-relaxed font-medium max-w-[400px]"
          >
            UniMind turns lecture PDFs and slides into verified summaries, quizzes, and AI study tools students can rely on.
          </motion.p>

          {/* CTAs — side by side, compact */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex items-center gap-3 mb-12"
          >
            <a 
              href="mailto:abdulsalam.shiikhow@gmail.com?subject=Inquiry about UniMind Academic AI&body=Hi UniMind Team,%0A%0AI am interested in learning more about how UniMind can support our institution. Please get in touch with me to schedule a demo.%0A%0ABest regards,%0A[Your Name]"
              className="btn-primary text-sm px-6 py-2.5 rounded-xl shadow-md shadow-emerald-900/15 hover:shadow-emerald-900/25 transition-all group flex items-center gap-2"
            >
              Contact Us for a Demo
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
            <button className="btn-secondary text-sm px-6 py-2.5 rounded-xl transition-all flex items-center gap-2">
              Watch Product Tour
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>
          </motion.div>

          {/* Built for universities text */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex items-center gap-4 text-sm text-slate-500 font-medium"
          >
            <p className="flex items-center gap-2">
              <Users className="w-4 h-4" />   Built for Universities, Educators and Students
            </p>
          </motion.div>
        </motion.div>

        {/* ── Right: Mockup ──────────────────────────── */}
        <motion.div 
          className="hidden lg:block flex-1 pl-8 -mr-16 xl:-mr-24 2xl:-mr-40"
          initial={{ opacity: 0, x: 50, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <DashboardMockup />
        </motion.div>

      </div>
    </section>
  );
};
