"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, ShieldCheck, BadgeCheck, GraduationCap, Award, BookOpen } from "lucide-react";
import { Reveal } from "./Reveal";
import { motion, AnimatePresence } from "framer-motion";
import { testimonials } from "@/data/testimonials";

export const Testimonial = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const next = () => setActiveIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () => setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <section id="testimonials" className="section-padding bg-white overflow-hidden">
      <div className="landing-container">

        <Reveal>
          <div className="text-center mb-20">
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">Voice of Authority</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
              Trusted by Global <br />
              <span className="text-slate-400">Academic Leaders.</span>
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="relative max-w-6xl mx-auto">
            {/* Background pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#e2e8f0_1px,_transparent_1px)] [background-size:32px_32px] opacity-30 -z-10" />

            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 md:p-20 shadow-2xl shadow-slate-200/50 relative">
              {/* Quote Icon */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-3xl bg-slate-900 flex items-center justify-center shadow-xl">
                <Quote className="w-7 h-7 text-emerald-400 fill-emerald-400" />
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-16">

                {/* Author Image & Credentials */}
                <div className="shrink-0 relative group">
                  <div className="w-48 h-48 rounded-[2.5rem] overflow-hidden border-4 border-slate-50 shadow-lg group-hover:scale-105 transition-transform duration-500">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeIndex}
                        src={testimonials[activeIndex].image}
                        alt={testimonials[activeIndex].author}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg border-4 border-white">
                    {React.createElement(testimonials[activeIndex].credentialIcon, { className: "w-5 h-5", strokeWidth: 2.5 })}
                  </div>
                </div>

                {/* Quote Content */}
                <div className="flex-1 text-center lg:text-left">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeIndex}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.4 }}
                    >
                      <blockquote className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-[1.3] mb-10 italic min-h-[140px]">
                        "{testimonials[activeIndex].quote}"
                      </blockquote>

                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                          <h4 className="text-xl font-black text-slate-900 mb-1">{testimonials[activeIndex].author}</h4>
                          <p className="text-slate-500 font-bold mb-1">{testimonials[activeIndex].role}</p>
                          <p className="text-sm text-emerald-600 font-black tracking-widest uppercase">{testimonials[activeIndex].institution}</p>
                        </div>

                        {/* Nav controls */}
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={prev}
                            className="w-12 h-12 rounded-2xl border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all shadow-sm"
                          >
                            <ChevronLeft className="w-6 h-6" />
                          </button>
                          <button
                            onClick={next}
                            className="w-12 h-12 rounded-2xl border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all shadow-sm"
                          >
                            <ChevronRight className="w-6 h-6" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

              </div>

              {/* Progress indicators */}
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 lg:left-20 lg:translate-x-0 flex gap-1.5">
                {testimonials.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className={`h-1 rounded-full cursor-pointer transition-all duration-500 ${i === activeIndex ? 'bg-emerald-600 w-12' : 'bg-slate-100 w-6'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
};
