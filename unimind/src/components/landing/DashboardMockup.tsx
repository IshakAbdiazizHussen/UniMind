"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Target,
  AlignLeft,
  Star,
  Hash,
  Settings,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Play,
  Clock,
  CheckCircle2,
  Flame,
  RefreshCcw,
  AlertCircle,
  Zap,
  Brain,
} from "lucide-react";
import { motion } from "framer-motion";

/* ─────────────────────────────────────────────
   Internal Sub-components (sized for 900px canvas)
───────────────────────────────────────────── */

const TrafficLights = () => (
  <div className="flex items-center gap-1.5">
    <div className="w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E]" />
    <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]" />
    <div className="w-3 h-3 rounded-full bg-[#28C840] border border-[#1DAD2B]" />
  </div>
);

const NavItem = ({
  icon: Icon,
  label,
  active = false,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
}) => (
  <div
    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer text-[11px] font-medium transition-colors
      ${active ? "bg-slate-200/80 text-slate-900 font-semibold" : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"}`}
  >
    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
    <span className="truncate">{label}</span>
  </div>
);

const MapNode = ({
  label,
  main = false,
  className = "",
  delay = 0
}: {
  label: string;
  main?: boolean;
  className?: string;
  delay?: number
}) => (
  <motion.div
    initial={{ scale: 0.9, opacity: 0 }}
    animate={{
      scale: 1,
      opacity: 1,
      y: [0, -4, 0]
    }}
    transition={{
      scale: { duration: 0.5, delay },
      opacity: { duration: 0.5, delay },
      y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: delay * 2 }
    }}
    className={`absolute flex items-center justify-center text-center rounded-lg border text-[9px] font-semibold leading-tight px-2 py-1.5 shadow-sm
      ${main
        ? "bg-emerald-600 text-white border-emerald-700 w-[72px] z-10"
        : "bg-white text-slate-700 border-slate-200 w-[84px]"
      } ${className}`}
  >
    {label}
  </motion.div>
);

const QuizCard = ({
  title,
  progress,
  answers,
}: {
  title: string;
  progress: number;
  answers: string;
}) => (
  <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 flex-1">
    <p className="text-[11px] font-bold text-slate-800 mb-2.5">{title}</p>
    <div className="h-1 bg-slate-200 rounded-full mb-0.5 overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: `${progress}%` }}
        transition={{ duration: 1, delay: 0.5 }}
        className="h-full bg-emerald-500 rounded-full"
      />
    </div>
    <div className="flex items-center gap-1 mt-2">
      <CheckCircle2 className="w-3 h-3 text-slate-400" strokeWidth={2} />
      <span className="text-[10px] text-slate-500 font-medium">{answers}</span>
    </div>
  </div>
);

const VideoCard = ({
  duration,
  title,
  channel,
  bg,
}: {
  duration: string;
  title: string;
  channel: string;
  bg: string;
}) => (
  <div className="flex-1 min-w-0">
    <div className={`relative rounded-xl overflow-hidden mb-2 aspect-video ${bg} flex items-center justify-center group cursor-pointer`}>
      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
        <motion.div
          whileHover={{ scale: 1.2 }}
          className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center shadow"
        >
          <Play className="w-2.5 h-2.5 text-slate-800 fill-slate-800 ml-0.5" />
        </motion.div>
      </div>
      <div className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
        <Clock className="w-2 h-2" />
        {duration}
      </div>
    </div>
    <p className="text-[11px] font-bold text-slate-800 leading-snug mb-0.5 truncate">{title}</p>
    <p className="text-[10px] text-slate-500 font-medium">{channel}</p>
  </div>
);

/* ─────────────────────────────────────────────
   Floating Background Element
───────────────────────────────────────────── */
const FloatingElement = ({ children, className, delay = 0, yOffset = 20 }: { children: React.ReactNode, className: string, delay?: number, yOffset?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 0 }}
    animate={{
      opacity: [0.4, 0.8, 0.4],
      y: [0, -yOffset, 0],
      rotate: [0, 5, -5, 0]
    }}
    transition={{
      duration: 5 + Math.random() * 2,
      repeat: Infinity,
      ease: "easeInOut",
      delay
    }}
    className={`absolute pointer-events-none ${className}`}
  >
    {children}
  </motion.div>
);

/* ─────────────────────────────────────────────
   Main Export — Hero Mockup
───────────────────────────────────────────── */

export const DashboardMockup = () => {
  const [activeTab, setActiveTab] = useState<"mindmap" | "overview">("mindmap");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      if (containerRef.current) {
        const parentWidth = containerRef.current.parentElement?.getBoundingClientRect().width || window.innerWidth;
        const baseWidth = 855; // 900 * 0.95
        const newScale = Math.min(1, (parentWidth - 32) / baseWidth);
        setScale(newScale);
      }
    };
    const observer = new ResizeObserver(() => handleResize());
    if (containerRef.current?.parentElement) {
      observer.observe(containerRef.current.parentElement);
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto lg:mx-0"
      style={{
        width: 855 * scale,
        height: 589 * scale,
        flexShrink: 0,
        transition: "width 0.1s ease, height 0.1s ease",
      }}
    >
      {/* Floating Decorative Elements */}
      <FloatingElement className="top-[-48px] -left-12 text-emerald-500/20" delay={0}>
        <Zap className="w-12 h-12" />
      </FloatingElement>
      <FloatingElement className="-top-10 right-20 text-emerald-500/20" delay={2.5} yOffset={15}>
        <Brain className="w-10 h-10" />
      </FloatingElement>

      {/* Glows behind the window */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-emerald-100/60 rounded-full blur-[100px] -z-10" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-100/50 rounded-full blur-[100px] -z-10" />

      {/* Scale wrapper — absolutely positioned, anchored top-left */}
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 5, rotateY: -5 }}
        animate={{
          opacity: 1,
          y: [0, -10, 0],
          rotateX: 0,
          rotateY: 0
        }}
        transition={{
          opacity: { duration: 0.8 },
          y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
          rotateX: { duration: 1 },
          rotateY: { duration: 1 }
        }}
        style={{
          position: "absolute",
          top: 0,
          left: -88 * scale,
          width: 900,
          transform: `scale(${scale * 0.95})`,
          transformOrigin: "top left",
          perspective: "1000px"
        }}
      >
        {/* Browser Chrome Window */}
        <div className="rounded-[1.5rem] border border-slate-200 bg-[#F0F0F2] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.18)] overflow-hidden">

          {/* Title Bar */}
          <div className="h-11 bg-[#EAEAEC] border-b border-slate-300/60 flex items-center px-5 gap-3">
            <TrafficLights />
            <div className="flex items-center gap-1 ml-2">
              <button className="p-1 rounded hover:bg-black/8 transition-colors">
                <ChevronLeft className="w-4 h-4 text-slate-500" strokeWidth={2} />
              </button>
              <button className="p-1 rounded hover:bg-black/8 transition-colors">
                <ChevronRight className="w-4 h-4 text-slate-500" strokeWidth={2} />
              </button>
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-1.5 rounded-lg shadow-sm border border-slate-200/80 text-[12px] font-semibold text-slate-700">
              <div className="w-4 h-4 rounded-sm bg-emerald-600 flex items-center justify-center">
                <BookOpen className="w-2.5 h-2.5 text-white" strokeWidth={2.5} />
              </div>
              Chapter 1: Fundamentals of Physics
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-[12px] font-bold text-slate-600">Streak</span>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Flame className="w-4 h-4 text-orange-400" />
              </motion.div>
              <Settings className="w-4 h-4 text-slate-400" strokeWidth={1.8} />
              <MoreHorizontal className="w-4 h-4 text-slate-400" strokeWidth={1.8} />
            </div>
          </div>

          {/* App Layout */}
          <div className="flex bg-[#F5F5F7]">

            {/* Sidebar */}
            <div className="w-44 bg-white border-r border-slate-200/80 flex flex-col py-4 px-2.5 shrink-0" style={{ minHeight: 560 }}>

              <div className="space-y-0.5 mb-5">
                <NavItem icon={LayoutDashboard} label="Dashboard" />
                <NavItem icon={BookOpen} label="Courses" />
                <NavItem icon={FileText} label="Examinations" />
              </div>

              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.12em] px-2.5 mb-1.5">Sessions</p>
              <div className="space-y-0.5 mb-5">
                <NavItem icon={LayoutDashboard} label="Dashboard" active />
                <NavItem icon={AlignLeft} label="RevisionZCD" />
              </div>

              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.12em] px-2.5 mb-1.5">Sections</p>
              <div className="space-y-0.5 mb-6">
                <NavItem icon={Star} label="Essentials" />
                <NavItem icon={Hash} label="Series" />
                <NavItem icon={Target} label="Score" />
              </div>

              {/* Precaution Card */}
              <div className="mt-auto">
                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm mb-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-3 h-3 text-slate-500" strokeWidth={2} />
                    <span className="text-[11px] font-bold text-slate-800">Precaution</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 bg-slate-100 rounded-full" />
                    <div className="h-1.5 bg-slate-100 rounded-full w-4/5" />
                    <div className="h-1.5 bg-slate-100 rounded-full w-3/5" />
                  </div>
                </div>

                <div className="flex items-center gap-2 px-1">
                  <div className="w-6 h-6 rounded-full bg-emerald-700 flex items-center justify-center text-[9px] font-bold text-white shrink-0">UN</div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-slate-800 leading-none">UniMind</p>
                    <p className="text-[9px] text-slate-400 font-medium">AI Assitance</p>
                  </div>
                  <RefreshCcw className="w-3 h-3 text-slate-400 ml-auto shrink-0" strokeWidth={2} />
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-hidden p-5 flex flex-col gap-4">

              {/* Page Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-[20px] font-extrabold text-slate-900 leading-tight mb-1.5">
                    Chapter 1: Fundamentals of Physics
                  </h1>
                  <div className="flex items-center gap-2 text-slate-400 text-[10px] font-medium">
                    <FileText className="w-3 h-3" strokeWidth={2} />
                    <span>6 sections</span>
                    <span className="text-slate-300">·</span>
                    <span>12 study materials</span>
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="shrink-0 bg-emerald-600 text-white text-[11px] font-bold px-4 py-2 rounded-xl shadow-sm shadow-emerald-900/20 flex items-center gap-1.5"
                >
                  <Play className="w-3 h-3 fill-white" />
                  Start Session
                </motion.button>
              </div>

              {/* Summary + AI Chat row */}
              <div className="grid grid-cols-2 gap-4">

                {/* Summary */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
                >
                  <h3 className="text-[13px] font-extrabold text-slate-900 mb-3">Summary</h3>
                  <ul className="space-y-2">
                    {[
                      "Displacement measures distance along a path that one can parameterize in configuration space; statoundsunder a specified condition.",
                      "Gravitationally and electrostatically interact particles over a certain all distancedistance.",
                      "Establishestandard if the combined relativistic can self expressed in candle state. blocks.",
                      "Elasticitid transform no demand thus states thread, and words, which werercercerniedchangeof other types.",
                    ].map((item, i) => (
                      <li key={i} className="flex gap-2 text-[10px] text-slate-500 font-medium leading-snug">
                        <span className="mt-1 w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>

                {/* Right col */}
                <div className="flex flex-col gap-3">

                  {/* AI Chat */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-[13px] font-extrabold text-slate-900">AI Chat</h3>
                      <div className="flex gap-1">
                        {[
                          "bg-slate-800", "bg-slate-300", "bg-blue-500", "bg-yellow-400", "bg-red-500",
                        ].map((c, i) => (
                          <div key={i} className={`w-5 h-5 rounded-md ${c}`} />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex gap-1.5 items-start">
                        <div className="w-4 h-4 rounded-full bg-emerald-600 flex items-center justify-center text-[8px] text-white font-bold shrink-0 mt-0.5">S</div>
                        <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 flex-1">
                          <p className="text-[10px] text-slate-600 font-medium italic">Summarizing points...</p>
                        </div>
                      </div>
                      <div className="flex gap-1.5 items-start">
                        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[8px] text-emerald-700 font-bold shrink-0 mt-0.5">A</div>
                        <div className="flex-1">
                          <p className="text-[9px] font-bold text-slate-400 mb-0.5">UniMind AI</p>
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                            className="text-[10px] text-slate-600 font-medium leading-relaxed"
                          >
                            Based on your course materials, the energy conversion in this system follows the First Law of Thermodynamics...
                          </motion.p>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Quiz Cards */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                  >
                    <h3 className="text-[13px] font-extrabold text-slate-900 mb-2">Quiz Cards</h3>
                    <div className="flex gap-2">
                      <QuizCard title="Topic 1 Quiz - 90%" progress={90} answers="5/true" />
                      <QuizCard title="Topic 1 Quiz - 60%" progress={60} answers="3/true" />
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Mind Map + Videos row */}
              <div className="grid grid-cols-2 gap-4">

                {/* Mind Map */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
                >
                  <h3 className="text-[13px] font-extrabold text-slate-900 mb-2">Mind Map</h3>
                  <div className="flex gap-4 border-b border-slate-100 mb-3">
                    {[
                      { key: "mindmap", label: "Mind Map", icon: AlignLeft },
                      { key: "overview", label: "Overview", icon: Clock },
                    ].map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => setActiveTab(key as "mindmap" | "overview")}
                        className={`flex items-center gap-1 pb-2 text-[10px] font-bold transition-colors border-b-2 -mb-px ${activeTab === key
                          ? "text-slate-900 border-slate-900"
                          : "text-slate-400 border-transparent"
                          }`}
                      >
                        <Icon className="w-2.5 h-2.5" strokeWidth={2} />
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Diagram */}
                  <div className="relative h-40 overflow-hidden">
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 360 160" fill="none">
                      <motion.path
                        d="M 172 80 Q 220 45 255 35"
                        stroke="#d1d5db"
                        strokeWidth="1.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5, delay: 1 }}
                      />
                      <motion.path
                        d="M 172 80 Q 220 80 255 80"
                        stroke="#d1d5db"
                        strokeWidth="1.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5, delay: 1.2 }}
                      />
                      <motion.path
                        d="M 172 80 Q 220 115 255 130"
                        stroke="#d1d5db"
                        strokeWidth="1.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5, delay: 1.4 }}
                      />
                      <motion.path
                        d="M 130 80 Q 95 55 60 55"
                        stroke="#d1d5db"
                        strokeWidth="1.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5, delay: 1.6 }}
                      />
                      <motion.path
                        d="M 130 80 Q 95 110 60 115"
                        stroke="#d1d5db"
                        strokeWidth="1.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5, delay: 1.8 }}
                      />
                    </svg>
                    <MapNode label="Physics Base" main className="left-[34%] top-[38%]" delay={1} />
                    <MapNode label="Thermodynamics" className="right-[1%] top-[2%]" delay={1.2} />
                    <MapNode label="Kinematics" className="right-[1%] top-[40%]" delay={1.4} />
                    <MapNode label="Electromagnetism" className="right-[1%] top-[70%]" delay={1.6} />
                    <MapNode label="Quantum Mech" className="left-[0%] top-[10%]" delay={1.8} />
                    <MapNode label="Optics & Light" className="left-[0%] top-[65%]" delay={2} />
                  </div>
                </motion.div>

                {/* Recommended Videos */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1 }}
                  className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
                >
                  <h3 className="text-[13px] font-extrabold text-slate-900 mb-3">Recommended Videos</h3>
                  <div className="flex gap-3">
                    <VideoCard
                      duration="12:45"
                      title="Newton's Laws of Motion Explained"
                      channel="Khan Academy"
                      bg="bg-gradient-to-br from-slate-700 to-slate-900"
                    />
                    <VideoCard
                      duration="9:18"
                      title="Work, Energy and Power in Physics"
                      channel="The Organic Chemistry Tutor"
                      bg="bg-gradient-to-br from-orange-400 to-amber-500"
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* Verified badge — inside the scale wrapper so it scales with the UI */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
          transition={{
            opacity: { duration: 0.5, delay: 1.5 },
            scale: { duration: 0.5, delay: 1.5 },
            y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
          }}
          className="absolute -bottom-10 right-10 z-20 bg-white py-3.5 px-6 rounded-[1rem] border border-slate-200 shadow-2xl flex items-center gap-3"
        >
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </div>
          <span className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.18em] whitespace-nowrap">
            Verified Academic Output
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};
