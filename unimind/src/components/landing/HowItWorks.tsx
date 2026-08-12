"use client";

import React from "react";
import { Upload, Cpu, LayoutGrid, Share2, GraduationCap, ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "./Reveal";
import { motion } from "framer-motion";

const steps = [
  {
    icon: Upload,
    title: "1. Upload Curriculum",
    description: "Teachers upload lecture slides, PDFs, or textbook chapters. Every source is securely indexed and chunked.",
    accent: "bg-red-50 text-red-600 border-red-100",
    preview: (
      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="h-2 w-16 bg-slate-200 rounded-full" />
          <div className="h-2 w-8 bg-slate-100 rounded-full" />
        </div>
        <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center gap-2">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Upload className="w-6 h-6 text-slate-300" />
          </motion.div>
          <div className="h-1.5 w-24 bg-slate-100 rounded-full" />
        </div>
      </div>
    )
  },
  {
    icon: Cpu,
    title: "2. Grounded Processing",
    description: "UniMind's RAG architecture analyzes the content, creating an internal knowledge map based only on your source.",
    accent: "bg-blue-50 text-blue-600 border-blue-100",
    preview: (
      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          >
            <Cpu className="w-4 h-4 text-blue-500" />
          </motion.div>
          <div className="h-2 w-24 bg-slate-200 rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="h-2 w-full bg-white rounded-full border border-slate-100 overflow-hidden">
            <motion.div 
              className="h-full bg-blue-400"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
          <div className="h-2 w-3/4 bg-white rounded-full border border-slate-100" />
          <div className="h-2 w-1/2 bg-blue-100 rounded-full border border-blue-200" />
        </div>
      </div>
    )
  },
  {
    icon: LayoutGrid,
    title: "3. Resource Generation",
    description: "Instantly create summaries, quizzes, and mind maps. All resources are draft-ready for instructor review.",
    accent: "bg-emerald-50 text-emerald-600 border-emerald-100",
    preview: (
      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-2 gap-2">
          <motion.div 
            whileInView={{ opacity: [0, 1], scale: [0.8, 1] }}
            className="h-10 rounded-lg bg-white border border-slate-100 flex items-center justify-center"
          >
            <LayoutGrid className="w-4 h-4 text-emerald-500" />
          </motion.div>
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="h-10 rounded-lg bg-white border border-slate-100" 
          />
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="h-10 rounded-lg bg-white border border-slate-100" 
          />
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="h-10 rounded-lg bg-emerald-600 shadow-sm" 
          />
        </div>
      </div>
    )
  },
  {
    icon: Share2,
    title: "4. Review & Publish",
    description: "Instructor reviews the outputs, makes adjustments, and publishes a secure learning package to the class.",
    accent: "bg-violet-50 text-violet-600 border-violet-100",
    preview: (
      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="h-2 w-20 bg-slate-200 rounded-full" />
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-4 w-10 bg-emerald-100 rounded-full border border-emerald-200" 
          />
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-2 flex items-center justify-between">
          <div className="h-1.5 w-24 bg-slate-100 rounded-full" />
          <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-2.5 h-2.5 text-white" strokeWidth={3} />
          </div>
        </div>
      </div>
    )
  }
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="section-padding bg-white relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-[0.03] grayscale">
        <div className="absolute top-20 right-[-10%] w-[60%] h-[60%] border-[2px] border-slate-900 rounded-full" />
        <div className="absolute top-40 right-[-5%] w-[40%] h-[40%] border-[1px] border-slate-900 rounded-full" />
      </div>

      <div className="landing-container relative">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-6 border border-blue-100">
                <Zap className="w-3 h-3" strokeWidth={2.5} />
                Strategic Roadmap
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-5">
                The Path to <br />
                <span className="text-emerald-600">Verified Learning.</span>
              </h2>
              <p className="text-lg text-slate-500 font-medium leading-relaxed">
                A seamless bridge between teaching materials and student success. 
                UniMind creates a controlled environment where AI works for the curriculum.
              </p>
            </div>
            {/* <div className="shrink-0 flex items-center gap-2 pb-2">
              <div className="flex -space-x-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center overflow-hidden ring-4 ring-slate-50/50">
                    <img src={`https://i.pravatar.cc/100?u=${i + 20}`} alt="User" className="w-full h-full object-cover opacity-80" />
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Educator Approved</p>
            </div> */}
          </div>
        </Reveal>

        {/* Steps Grid */}
        <StaggerContainer>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Connector Line (Desktop) */}
            <div className="hidden lg:block absolute top-[5.5rem] left-[15%] right-[15%] h-[1px] bg-slate-100 -z-10" />

            {steps.map((step, idx) => (
              <StaggerItem key={idx}>
                <div className="group flex flex-col items-start h-full">
                  {/* Icon & Number */}
                  <div className="relative mb-8">
                    <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-sm transition-all duration-300 group-hover:shadow-lg ${step.accent}`}>
                      <step.icon className="w-6 h-6" strokeWidth={2} />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-900 text-[10px] font-bold flex items-center justify-center shadow-sm">
                      0{idx + 1}
                    </div>
                  </div>

                  {/* Text content */}
                  <h3 className="text-xl font-bold text-slate-900 mb-4 group-hover:text-emerald-600 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium mb-8 pr-4">
                    {step.description}
                  </p>

                  {/* Preview UI */}
                  <div className="w-full mt-auto opacity-80 group-hover:opacity-100 transition-opacity">
                    {step.preview}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>

        {/* Final Student Experience (Step 5 - Heroic Style) */}
        <Reveal delay={0.4}>
          <div className="mt-16 p-10 rounded-[3rem] border border-slate-200 bg-slate-50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
               <GraduationCap className="w-40 h-40 text-slate-900" strokeWidth={0.5} />
            </div>
            
            <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
              <div className="max-w-xl text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold mb-6 border border-emerald-200 uppercase tracking-widest">
                  Step 05 — The Result
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900 mb-4">
                  Students Learn Interactively
                </h3>
                <p className="text-base text-slate-500 font-medium leading-relaxed mb-8">
                  Students engage with the materials through our source-grounded AI tutor. 
                  Every answer points back to the curriculum, fostering deep mastering and exam confidence.
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
                   {["Grounded AI", "Interactive Q&A", "Source Citations", "Verified Maps"].map((tag) => (
                     <div key={tag} className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                       <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.5} />
                       {tag}
                     </div>
                   ))}
                </div>
              </div>
              
              <button className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-slate-900/10 hover:shadow-slate-900/20 transition-all hover:bg-slate-800">
                Start Learning Path
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
};
