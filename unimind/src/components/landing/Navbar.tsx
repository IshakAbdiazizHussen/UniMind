"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Brain, Menu, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it Works" },
  { href: "/#trust", label: "Trust & Safety" },
  { href: "/#impact", label: "Impact" },
  { href: "/#testimonials", label: "Testimonials" },
];

export const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMenuOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 h-[var(--navbar-height)] flex items-center transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100" : "glass-nav"
          }`}
      >
        <div className="landing-container w-full flex items-center justify-between">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/20">
                <Brain className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-black tracking-tight text-slate-900 font-outfit">UniMind</span>
            </Link>
          </motion.div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA - Removed for landing-only site */}
          <div className="hidden md:flex items-center gap-4">
            <a 
              href="mailto:abdulsalam.shiikhow@gmail.com?subject=Inquiry about UniMind Academic AI&body=Hi UniMind Team,%0A%0AI am interested in learning more about how UniMind can support our institution. Please get in touch with me to schedule a demo.%0A%0ABest regards,%0A[Your Name]"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl transition-all shadow-sm shadow-emerald-900/20 active:scale-95"
            >
              Contact Team
            </a>
          </div>

          {/* Mobile: hamburger */}
          <div className="flex md:hidden items-center gap-3">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-emerald-300 hover:text-emerald-600 transition-all shadow-sm"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
              onClick={closeMenu}
            />

            {/* Slide-down drawer */}
            <motion.div
              key="drawer"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-[var(--navbar-height)] left-4 right-4 z-50 md:hidden"
            >
              <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl shadow-slate-900/10 overflow-hidden">
                {/* Nav links */}
                <div className="p-3 space-y-1">
                  {navLinks.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        href={link.href}
                        onClick={closeMenu}
                        className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors group"
                      >
                        {link.label}
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100 mx-3" />

                {/* CTA buttons - Updated for landing-only */}
                <div className="p-3 flex flex-col gap-2">
                  <a
                    href="mailto:abdulsalam.shiikhow@gmail.com?subject=Inquiry about UniMind Academic AI&body=Hi UniMind Team,%0A%0AI am interested in learning more about how UniMind can support our institution. Please get in touch with me to schedule a demo.%0A%0ABest regards,%0A[Your Name]"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold px-5 py-3 rounded-xl text-center transition-colors shadow-sm shadow-emerald-900/20"
                  >
                    Contact Team
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
