"use client";

import React from "react";
import Link from "next/link";
import { Github, Twitter, Linkedin, Brain, Mail, MapPin, Phone } from "lucide-react";
import { Reveal } from "./Reveal";

const footerLinks = {
  product: [
    { label: "Features", href: "/#features" },
    { label: "How it Works", href: "/#how-it-works" },
    { label: "Academic Integrity", href: "/#trust" },
    { label: "Impact", href: "/#impact" },
    { label: "Testimonials", href: "/#testimonials" },
  ],
  resources: [
    { label: "Documentation", href: "/documentation" },
    { label: "Product Overview", href: "/overview" },
    { label: "Support", href: "mailto:abdulsalam.shiikhow@gmail.com?subject=Support Request: UniMind Academic AI" },
  ],
  UniMind: [
    { label: "About Us", href: "/about" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Contact", href: "mailto:abdulsalam.shiikhow@gmail.com?subject=Inquiry about UniMind Academic AI&body=Hi UniMind Team,%0A%0AI am interested in learning more about how UniMind can support our institution. Please get in touch with me to schedule a demo.%0A%0ABest regards,%0A[Your Name]" }
  ],
};

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-100 pt-24 pb-12 overflow-hidden">
      <div className="landing-container">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 mb-20">

          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Reveal>
              <div className="flex items-center gap-2 mb-8">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/20">
                  <Brain className="text-white w-6 h-6" />
                </div>
                <span className="text-xl font-black tracking-tight text-slate-900 font-outfit">
                  UniMind
                </span>
              </div>
              <p className="text-slate-500 font-medium leading-relaxed mb-8 max-w-sm">
                The world's first teacher-grounded AI learning workspace.
                Bridging the gap between static content and deep understanding.
              </p>
              <div className="flex items-center gap-4">
                {[
                  { icon: Twitter, href: "#" },
                  { icon: Linkedin, href: "#" },
                  { icon: Github, href: "#" },
                  { icon: Mail, href: "mailto:abdulsalam.shiikhow@gmail.com?subject=Inquiry about UniMind Academic AI" },
                ].map((social, i) => (
                  <a
                    key={i}
                    href={social.href}
                    className="w-10 h-10 rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-all duration-300"
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-12">
            <Reveal delay={0.1}>
              <div>
                <h4 className="text-slate-900 font-bold text-sm uppercase tracking-widest mb-8">Product</h4>
                <ul className="space-y-4">
                  {footerLinks.product.map(link => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-slate-500 font-medium hover:text-emerald-600 transition-colors text-sm">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div>
                <h4 className="text-slate-900 font-bold text-sm uppercase tracking-widest mb-8">Resources</h4>
                <ul className="space-y-4">
                  {footerLinks.resources.map(link => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-slate-500 font-medium hover:text-emerald-600 transition-colors text-sm">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="col-span-2 md:col-span-1">
                <h4 className="text-slate-900 font-bold text-sm uppercase tracking-widest mb-8">UniMind</h4>
                <ul className="space-y-4">
                  {footerLinks.UniMind.map(link => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-slate-500 font-medium hover:text-emerald-600 transition-colors text-sm">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Subtle background glow */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-50/40 rounded-full blur-[100px] pointer-events-none" />
        <div className="text-sm flex justify-center text-slate-400 font-medium">
          © 2026 UniMind AI. Built for the future of education.
        </div>
      </div>
    </footer>
  );
};
