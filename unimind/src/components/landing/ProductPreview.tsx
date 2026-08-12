"use client";

import React, { useState } from "react";
import { DashboardMockup } from "./DashboardMockup";
import { User, Users, CheckCircle2, ChevronRight, Zap, Monitor, Layout, Search, Settings } from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "./Reveal";
import { motion, AnimatePresence } from "framer-motion";

const previews = [
  {
    id: "student",
    label: "Student Experience",
    icon: User,
    title: "The Ultimate Study Companion",
    description: "Students gain access to a source-grounded workspace where AI answers are always cited, quizzes are relevant, and summaries are actually useful.",
    features: ["Instant Chapter Summaries", "AI Tutor with Citations", "Interactive Mind Maps", "Auto-Generated Quizzes"],
    accent: "text-blue-600 bg-blue-50 border-blue-100"
  },
  {
    id: "teacher",
    label: "Instructor Control",
    icon: Users,
    title: "Curriculum Management Simplified",
    description: "Upload your existing materials and let UniMind handle the heavy lifting. Review and approve AI-generated assets before they reach students.",
    features: ["One-Click PDF Indexing", "Instructor Approval Queue", "Student Insights Dashboard", "Secure Link Publishing"],
    accent: "text-emerald-600 bg-emerald-50 border-emerald-100"
  }
];

export const ProductPreview = () => {
  const [activeTab, setActiveTab] = useState(previews[0].id);
  const activePreview = previews.find(p => p.id === activeTab) || previews[0];

  return (
    <section id="product-preview" className="section-padding bg-white relative overflow-hidden">
      {/* Background Decorative Element */}
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-emerald-50/50 rounded-full blur-[120px] -z-10" />

      <div className="landing-container">
        {/* Section Header */}
        <Reveal>
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold mb-6">
              <Monitor className="w-3 h-3" />
              Product Interface
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
              Designed for the <br />
              <span className="text-slate-400">Modern Academic Workflow.</span>
            </h2>
            <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
              A seamless bridge between academic rigour and AI-native efficiency. 
              Experience the most controlled AI platform in higher education.
            </p>
          </div>
        </Reveal>

        {/* Tab Switcher */}
        <Reveal delay={0.2}>
          <div className="flex justify-center mb-20">
            <div className="inline-flex p-1.5 bg-slate-100 border border-slate-200 rounded-[2rem] gap-1.5">
              {previews.map((preview) => (
                <button
                  key={preview.id}
                  onClick={() => setActiveTab(preview.id)}
                  className={`flex items-center gap-3 px-8 py-3.5 rounded-[1.6rem] text-sm font-extrabold transition-all relative ${
                    activeTab === preview.id
                      ? "text-slate-900"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {activeTab === preview.id && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute inset-0 bg-white rounded-[1.6rem] shadow-xl shadow-slate-200"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    <preview.icon className={`w-4 h-4 transition-colors ${activeTab === preview.id ? "text-emerald-600" : "text-slate-400"}`} strokeWidth={2.5} />
                    {preview.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Display Area */}
        <div className="relative">
          <div className="grid lg:grid-cols-12 gap-16 items-center">
            
            {/* Left Side: Content */}
            <div className="lg:col-span-4 space-y-10">
               <AnimatePresence mode="wait">
                 <motion.div 
                   key={activeTab}
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                 >
                    <div>
                      <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">Core Module</p>
                      <h3 className="text-4xl font-extrabold text-slate-900 mb-6 leading-tight">
                        {activePreview.title}
                      </h3>
                      <p className="text-base text-slate-500 leading-relaxed font-medium">
                        {activePreview.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 mt-10">
                       {activePreview.features.map((feature, i) => (
                         <motion.div 
                           key={i} 
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           transition={{ delay: i * 0.1 }}
                           className="flex items-center gap-4 group cursor-default"
                         >
                            <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center group-hover:bg-emerald-600 transition-colors">
                               <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 group-hover:text-white" strokeWidth={3} />
                            </div>
                            <span className="text-base font-bold text-slate-700">{feature}</span>
                         </motion.div>
                       ))}
                    </div>

                    <motion.button 
                      whileHover={{ x: 5 }}
                      className="flex items-center gap-2 group text-sm font-bold text-slate-900 pt-8 hover:text-emerald-600 transition-colors"
                    >
                       Deep dive into this module
                       <ChevronRight className="w-4 h-4 text-emerald-600" strokeWidth={3} />
                    </motion.button>
                 </motion.div>
               </AnimatePresence>
            </div>

            {/* Right Side: Mockup Browser Frame */}
            <div className="lg:col-span-8">
               <Reveal delay={0.4}>
                 <div className="relative">
                    {/* Browser Decorations */}
                    <div className="absolute -top-12 -left-12 -z-10 w-[200%] h-[150%] bg-gradient-to-br from-emerald-100/30 via-white to-transparent opacity-50 blur-[80px]" />
                    
                    <motion.div 
                      className="bg-white rounded-[2.5rem] border border-slate-200 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.12)] p-4 relative"
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.4 }}
                    >
                       {/* Browser UI Bar */}
                       <div className="flex items-center gap-6 px-6 py-4 mb-4 bg-slate-50 border border-slate-100 rounded-2xl">
                          <div className="flex gap-1.5">
                             <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                             <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                             <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                          </div>
                          <div className="flex-1 max-w-sm h-7 bg-white border border-slate-200 rounded-lg flex items-center px-3 gap-2">
                             <Search className="w-3 h-3 text-slate-300" />
                             <div className="w-32 h-2 bg-slate-100 rounded-full" />
                          </div>
                          <div className="ml-auto flex gap-3">
                             <Layout className="w-4 h-4 text-slate-300" />
                             <Settings className="w-4 h-4 text-slate-300" />
                          </div>
                       </div>
                       
                       <div className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/50">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={activeTab}
                              initial={{ opacity: 0, scale: 0.98 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.98 }}
                              transition={{ duration: 0.5 }}
                            >
                              <DashboardMockup />
                            </motion.div>
                          </AnimatePresence>
                       </div>
                    </motion.div>

                    {/* Floatings Tags */}
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.8 }}
                      className="absolute -top-6 -right-6 bg-white border border-slate-200 px-6 py-4 rounded-2xl shadow-xl animate-float"
                    >
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
                             <Zap className="w-5 h-5 text-white" fill="white" />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</p>
                             <p className="text-sm font-extrabold text-slate-900">Grounded Output Verified</p>
                          </div>
                       </div>
                    </motion.div>
                 </div>
               </Reveal>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
