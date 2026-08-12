"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, ShieldCheck, BadgeCheck, GraduationCap, Award, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal } from "./Reveal";

/* ── University Building SVG illustration ── */
const UniversityIllustration = () => (
  <svg viewBox="0 0 260 200" fill="none" className="w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
    {/* Main dome building */}
    <ellipse cx="130" cy="90" rx="35" ry="38" stroke="#15803d" strokeWidth="1.5" />
    <path d="M95 90 Q130 40 165 90" stroke="#15803d" strokeWidth="1.5" fill="none" />
    {/* Dome top */}
    <path d="M130 52 L130 42 M126 45 L134 45" stroke="#15803d" strokeWidth="1.2" />
    {/* Main body */}
    <rect x="85" y="90" width="90" height="75" stroke="#15803d" strokeWidth="1.2" fill="none" />
    {/* Columns */}
    {[98, 112, 128, 144, 158].map(x => (
      <rect key={x} x={x} y="90" width="5" height="75" stroke="#15803d" strokeWidth="0.8" fill="none" />
    ))}
    {/* Main door */}
    <rect x="118" y="130" width="24" height="35" rx="12" stroke="#15803d" strokeWidth="1.2" fill="none" />
    {/* Windows upper */}
    {[98, 148].map(x => (
      <rect key={x} x={x} y="100" width="14" height="18" rx="7" stroke="#15803d" strokeWidth="0.8" fill="none" />
    ))}
    {/* Steps */}
    <path d="M75 165 L185 165" stroke="#15803d" strokeWidth="1.2" />
    <path d="M70 170 L190 170" stroke="#15803d" strokeWidth="1.2" />
    <path d="M65 175 L195 175" stroke="#15803d" strokeWidth="1.2" />
    {/* Side wings */}
    <rect x="30" y="110" width="55" height="55" stroke="#15803d" strokeWidth="1" fill="none" />
    <rect x="175" y="110" width="55" height="55" stroke="#15803d" strokeWidth="1" fill="none" />
    {/* Wing columns */}
    {[35, 48, 61].map(x => <rect key={x} x={x} y="110" width="3" height="55" stroke="#15803d" strokeWidth="0.6" fill="none" />)}
    {[180, 193, 206].map(x => <rect key={x} x={x} y="110" width="3" height="55" stroke="#15803d" strokeWidth="0.6" fill="none" />)}
    {/* Trees */}
    <path d="M15 175 L15 155 M8 162 Q15 148 22 162" stroke="#15803d" strokeWidth="1" fill="none" />
    <path d="M245 175 L245 155 M238 162 Q245 148 252 162" stroke="#15803d" strokeWidth="1" fill="none" />
  </svg>
);

import { testimonials } from "@/data/testimonials";

export const TestimonialCTA = () => {
  const [active, setActive] = useState(0);
  const next = () => setActive((p) => (p + 1) % testimonials.length);
  const prev = () => setActive((p) => (p - 1 + testimonials.length) % testimonials.length);
  const t = testimonials[active];

  return (
    <div id="testimonials">

      {/* ── TESTIMONIAL CAROUSEL ── */}
      <section className="bg-white py-20 overflow-hidden">
        <div className="landing-container">
          <Reveal>
            <div className="relative rounded-3xl overflow-hidden border border-slate-100 shadow-lg">
              {/* Left green gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/80 via-white/60 to-white pointer-events-none" />

              {/* University illustration — right side */}
              <div className="absolute right-0 top-0 h-full w-72 pointer-events-none flex items-center justify-center pr-4">
                <UniversityIllustration />
              </div>

              {/* Prev arrow */}
              <button
                onClick={prev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white border border-slate-200 shadow hidden md:flex items-center justify-center text-slate-400 hover:text-slate-700 hover:border-slate-400 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Next arrow */}
              <button
                onClick={next}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white border border-slate-200 shadow hidden md:flex items-center justify-center text-slate-400 hover:text-slate-700 hover:border-slate-400 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Content */}
              <div className="relative z-10 px-6 py-10 md:px-16 md:py-14 max-w-3xl">
                {/* Big quote marks */}
                <div className="text-emerald-500 text-7xl font-serif leading-none mb-2 -ml-2 select-none">"</div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  >
                    {/* Quote */}
                    <blockquote className="text-xl md:text-3xl font-bold text-slate-900 leading-snug mb-8">
                      {t.quote}
                    </blockquote>

                    {/* Author row */}
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-md shrink-0">
                        <img src={t.image} alt={t.author} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-900 text-sm">{t.author}</p>
                        <p className="text-xs text-slate-500 font-medium">{t.role}</p>
                        <p className="text-xs text-slate-400 font-medium">{t.institution}</p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Dots */}
                <div className="flex gap-2 mt-8">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActive(i)}
                      className={`h-2 rounded-full transition-all duration-400 ${i === active ? "w-5 bg-emerald-600" : "w-2 bg-slate-200"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA SECTION ── */}
      <section id="cta" className="bg-slate-50 py-20 relative overflow-hidden">
        {/* Dot grid pattern — left side */}
        <div
          className="absolute left-0 top-0 h-full w-72 opacity-40"
          style={{
            backgroundImage: "radial-gradient(circle, #94a3b8 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        {/* Subtle green tint — right */}
        <div className="absolute right-0 top-0 h-full w-72 bg-gradient-to-l from-emerald-50/60 to-transparent" />

        <Reveal>
          <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
              Bring Trusted AI Learning to Your University
            </h2>
            <p className="text-slate-500 font-medium mb-10 text-base">
              Modern AI infrastructure for trusted academic learning.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-8 py-3.5 rounded-xl shadow-lg shadow-emerald-900/20 transition-colors text-sm"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-extrabold px-8 py-3.5 rounded-xl border border-slate-200 shadow-sm transition-colors text-sm"
              >
                Request Demo
              </motion.button>
            </div>
          </div>
        </Reveal>
      </section>

    </div>
  );
};
