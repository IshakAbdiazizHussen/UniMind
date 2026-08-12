"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { motion } from "framer-motion";

export const CTA = () => {
  return (
    <section className="section-padding bg-white pt-0 overflow-hidden">
      <div className="landing-container">
        <Reveal>
          <div className="relative overflow-hidden bg-gradient-to-r from-emerald-50 via-white to-blue-50 border border-slate-100 rounded-[3rem] p-16 md:p-24 text-center shadow-sm">
            
            {/* Decorative Dot Pattern - Left */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 0.1, x: 0 }}
              transition={{ duration: 1 }}
              className="absolute top-0 left-0 w-64 h-full select-none pointer-events-none hidden md:block"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#15803D_3px,_transparent_3px)] [background-size:32px_32px]"></div>
            </motion.div>

            {/* Decorative Dot Pattern - Right */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 0.1, x: 0 }}
              transition={{ duration: 1 }}
              className="absolute top-0 right-0 w-64 h-full select-none pointer-events-none hidden md:block"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#2563EB_3px,_transparent_3px)] [background-size:32px_32px]"></div>
            </motion.div>

            {/* Content */}
            <div className="relative z-10 max-w-3xl mx-auto">
              <motion.h2 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight"
              >
                Bring Trusted AI Learning to Your University
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-slate-500 text-lg md:text-xl mb-12 font-medium"
              >
                Modern AI infrastructure for trusted academic learning.
              </motion.p>
              
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <motion.a 
                  href="mailto:abdulsalam.shiikhow@gmail.com?subject=Inquiry about UniMind Academic AI&body=Hi UniMind Team,%0A%0AI am interested in learning more about how UniMind can support our institution. Please get in touch with me to schedule a demo.%0A%0ABest regards,%0A[Your Name]"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto bg-emerald-600 text-white px-10 py-4 rounded-xl text-lg font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/10 group"
                >
                  Contact Team
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.a>
                <motion.a 
                  href="mailto:abdulsalam.shiikhow@gmail.com?subject=Demo Request: UniMind Academic AI&body=Hi UniMind Team,%0A%0AI would like to request a formal demo of the UniMind platform for my department/institution. Please let me know when you are available.%0A%0ABest regards,%0A[Your Name]"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto bg-white text-slate-700 border border-slate-200 px-10 py-4 rounded-xl text-lg font-bold hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center"
                >
                  Request Demo
                </motion.a>
              </div>
            </div>

            {/* Subtle gradient accents */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/40 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-100/40 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2"></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
