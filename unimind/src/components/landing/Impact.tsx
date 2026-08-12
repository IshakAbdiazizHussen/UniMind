"use client";

import React from "react";
import { TrendingUp, GraduationCap, ShieldCheck, Zap, Activity, Users, Clock } from "lucide-react";
import { Reveal, StaggerContainer, StaggerItem } from "./Reveal";
import { motion } from "framer-motion";

const impactMetrics = [
  {
    icon: Clock,
    title: "Revision Efficiency",
    value: "70%",
    subtitle: "Faster Knowledge Capture",
    description: "Students identify core concepts and definitions in minutes, not hours, using grounded chapter summaries.",
    color: "emerald"
  },
  {
    icon: GraduationCap,
    title: "Concept Retention",
    value: "85%",
    subtitle: "Improved Clarity",
    description: "Multi-format learning (Quizzes, Maps, Summaries) reinforces understanding through active recall.",
    color: "blue"
  },
  {
    icon: ShieldCheck,
    title: "Information Accuracy",
    value: "98%",
    subtitle: "Source-Verified Output",
    description: "Eliminates the risks of generic AI hallucinations by anchoring every answer to approved course materials.",
    color: "emerald"
  },
  {
    icon: Activity,
    title: "Class Engagement",
    value: "3x",
    subtitle: "Interactive Participation",
    description: "Students engage deeper with course content through interactive AI chat and shareable study packages.",
    color: "blue"
  }
];

export const Impact = () => {
  return (
    <section id="impact" className="section-padding bg-white overflow-hidden">
      <div className="landing-container">
        
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-20 items-center">
          
          {/* Left Side: Content */}
          <Reveal>
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-8 border border-emerald-100/50">
                <Zap className="w-3 h-3" strokeWidth={2.5} />
                Quantifiable Academic Value
              </div>
              
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-8">
                Measured Impact for <br />
                <span className="text-emerald-600">Modern Universities.</span>
              </h2>
              
              <p className="text-lg text-slate-500 leading-relaxed font-medium mb-12">
                UniMind is designed to improve academic outcomes through a structured, 
                teacher-controlled AI layer. We bridge the gap between static documents and student success.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/50">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-slate-900 font-bold mb-1">Institutional Accountability</p>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      A platform that respects the university’s source materials and preserves instructor authority above all.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/50">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-slate-900 font-bold mb-1">Student-Centric Design</p>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      Tools built for deep learning, not just quick answers, ensuring students actually master their curriculum.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Side: Metrics Grid */}
          <StaggerContainer>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
              {/* Background decorative elements */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-100/30 rounded-full blur-[100px] -z-10" />
              
              {impactMetrics.map((metric, idx) => (
                <StaggerItem key={metric.title}>
                  <div 
                    className={`group p-8 rounded-[2.5rem] border border-slate-200 bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 ${
                      idx % 2 === 1 ? "md:mt-8" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        metric.color === "emerald" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                      }`}>
                        <metric.icon className="w-6 h-6" strokeWidth={2} />
                      </div>
                      <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.6, type: "spring" }}
                        className={`text-4xl font-extrabold tracking-tight ${
                        metric.color === "emerald" ? "text-emerald-600" : "text-blue-600"
                      }`}>
                        {metric.value}
                      </motion.div>
                    </div>
                    
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{metric.title}</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-4 ${
                      metric.color === "emerald" ? "text-emerald-500" : "text-blue-500"
                    }`}>
                      {metric.subtitle}
                    </p>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      {metric.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
          
        </div>
      </div>
    </section>
  );
};
