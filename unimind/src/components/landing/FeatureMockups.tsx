"use client";
import React from "react";
import { FileText, Brain, ArrowRight, CheckCircle2, HelpCircle, Network, Link2, BookOpen, Plus, Minus, Maximize2 } from "lucide-react";

/* ─── 1. Summary Mockup ─────────────────────────────────────────── */
export const SummaryMockup = () => (
  <div className="flex items-center gap-3">
    {/* PDF file */}
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div className="w-9 h-11 bg-white rounded-md border border-slate-200 shadow-sm flex items-center justify-center relative">
        <div className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[6px] font-bold px-1 py-0.5 rounded">PDF</div>
        <FileText className="w-4 h-4 text-slate-400" />
      </div>
      <span className="text-[7px] font-semibold text-slate-400">Lecture.pdf</span>
      <span className="text-[6px] text-slate-300">12.4 MB</span>
    </div>

    {/* Arrow connector */}
    <div className="flex-1 flex items-center gap-1">
      <div className="flex-1 h-px bg-slate-200 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-emerald-400" />
      </div>
      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0">
        <Brain className="w-4 h-4 text-emerald-600" />
      </div>
      <div className="flex-1 h-px bg-slate-200 relative">
        <div className="absolute top-1/2 right-2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-emerald-400" />
      </div>
    </div>

    {/* Summary card */}
    <div className="w-28 bg-white rounded-lg border border-slate-100 shadow-sm p-2 space-y-1 shrink-0">
      <div className="text-[7px] font-bold text-slate-700">Chapter 1 Summary</div>
      <div className="h-px bg-slate-100" />
      <div className="text-[6px] font-semibold text-slate-500">Overview</div>
      {[1,2].map(i => <div key={i} className="flex gap-1 items-center"><div className="w-1 h-1 rounded-full bg-slate-300 shrink-0" /><div className="h-1 bg-slate-100 rounded-full flex-1" /></div>)}
      <div className="text-[6px] font-semibold text-slate-500 mt-1">Key Concepts</div>
      {[1,2].map(i => <div key={i} className="flex gap-1 items-center"><div className="w-1 h-1 rounded-full bg-emerald-400 shrink-0" /><div className="h-1 bg-slate-100 rounded-full flex-1" /></div>)}
      <div className="text-[6px] font-semibold text-slate-500 mt-1">Definitions</div>
      {[1,2].map(i => <div key={i} className="flex gap-1 items-center"><div className="w-1 h-1 rounded-full bg-blue-300 shrink-0" /><div className="h-1 bg-slate-100 rounded-full flex-1" /></div>)}
      <div className="text-[6px] font-semibold text-slate-500 mt-1">Important Points</div>
      {[1,2].map(i => <div key={i} className="flex gap-1 items-center"><div className="w-1 h-1 rounded-full bg-amber-300 shrink-0" /><div className="h-1 bg-slate-100 rounded-full flex-1" /></div>)}
    </div>
  </div>
);

/* ─── 2. Quiz Mockup ─────────────────────────────────────────────── */
export const QuizMockup = () => (
  <div className="flex gap-2">
    <div className="flex-1 bg-white rounded-xl border border-slate-100 shadow-sm p-2.5 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[7px] font-semibold text-slate-400">Question 4 of 10</span>
        <span className="text-[7px] font-bold text-emerald-600">40%</span>
      </div>
      <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full w-[40%] bg-emerald-500 rounded-full" />
      </div>
      <p className="text-[7px] font-bold text-slate-800 leading-tight">
        Which of the following best describes gravitational potential energy?
      </p>
      <div className="space-y-1">
        {[
          "Energy stored in an object due to its motion",
          "Energy stored in an object due to its position",
          "Energy transferred through heat",
          "Energy possessed by electric charges"
        ].map((opt, i) => (
          <div key={i} className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[6px] font-medium ${i === 1 ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-100 bg-slate-50 text-slate-600"}`}>
            <div className={`w-2 h-2 rounded-full border shrink-0 flex items-center justify-center ${i === 1 ? "border-emerald-500 bg-emerald-500" : "border-slate-300"}`}>
              {i === 1 && <div className="w-0.5 h-0.5 rounded-full bg-white" />}
            </div>
            {opt}
          </div>
        ))}
      </div>
    </div>
    <div className="w-14 flex flex-col items-center justify-center gap-1 bg-white rounded-xl border border-slate-100 shadow-sm">
      <span className="text-[6px] font-bold text-slate-400">Your Score</span>
      <div className="relative w-10 h-10">
        <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90">
          <circle cx="18" cy="18" r="14" fill="none" stroke="#e2e8f0" strokeWidth="3" />
          <circle cx="18" cy="18" r="14" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="80 88" strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[8px] font-extrabold text-slate-800">8/10</div>
      </div>
      <span className="text-[6px] font-bold text-emerald-600">Great job!</span>
    </div>
  </div>
);

/* ─── 3. Q&A Mockup ──────────────────────────────────────────────── */
export const QAMockup = () => (
  <div className="space-y-2">
    <div className="flex justify-end">
      <div className="max-w-[78%] bg-slate-800 text-white rounded-2xl rounded-tr-sm px-2.5 py-1.5 text-[7px] font-medium flex items-center gap-1.5">
        Why does gravitational potential energy depend on height?
        <div className="w-4 h-4 rounded-full bg-slate-600 shrink-0 flex items-center justify-center text-[6px] font-bold">S</div>
      </div>
    </div>
    <div className="flex gap-1.5">
      <div className="w-5 h-5 rounded-md bg-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
        <Brain className="w-3 h-3 text-white" />
      </div>
      <div className="flex-1 bg-white border border-slate-100 rounded-2xl rounded-tl-sm p-2">
        <p className="text-[7px] text-slate-700 font-medium leading-relaxed mb-1.5">
          Gravitational potential energy depends on height because it is calculated based on the work done against gravity when lifting an object.
        </p>
        <div className="text-[6px] font-bold text-slate-400 mb-1">Sources</div>
        <div className="flex gap-1 flex-wrap">
          {["Summary · p. 3", "Lecture.pdf · p. 8", "Notes · p. 2"].map(s => (
            <span key={s} className="px-1 py-0.5 bg-slate-50 border border-slate-200 rounded text-[6px] font-semibold text-slate-600">{s}</span>
          ))}
        </div>
      </div>
    </div>
    <div className="border-t border-slate-100 pt-1.5">
      <div className="text-[6px] font-bold text-slate-400 mb-1">Your Materials</div>
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-0.5">
          {["Lecture.pdf","Notes.pdf"].map(f => (
            <div key={f} className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-red-400 rounded-sm" />
              <span className="text-[6px] text-slate-500 font-medium">{f}</span>
            </div>
          ))}
        </div>
        <ArrowRight className="w-2.5 h-2.5 text-slate-300" />
        <div className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-50 border border-slate-100 rounded-md">
          <div className="w-2.5 h-2.5 grid grid-cols-2 gap-0.5">
            {[1,2,3,4].map(i => <div key={i} className="bg-slate-300 rounded-[1px]" />)}
          </div>
          <span className="text-[6px] font-semibold text-slate-500">Chunking</span>
        </div>
        <ArrowRight className="w-2.5 h-2.5 text-slate-300" />
        <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full border border-slate-400" />
        </div>
        <ArrowRight className="w-2.5 h-2.5 text-slate-300" />
        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
      </div>
    </div>
  </div>
);

/* ─── 4. Mind Map Mockup ─────────────────────────────────────────── */
export const MindMapMockup = () => (
  <div className="relative h-36 overflow-hidden">
    <div className="absolute top-1 left-1 flex flex-col gap-0.5 z-10">
      {[Plus, Minus, Maximize2].map((Icon, i) => (
        <div key={i} className="w-4 h-4 bg-white border border-slate-200 rounded shadow-sm flex items-center justify-center">
          <Icon className="w-2.5 h-2.5 text-slate-400" />
        </div>
      ))}
    </div>
    <div className="absolute top-1 right-1">
      <Maximize2 className="w-2.5 h-2.5 text-emerald-500" />
    </div>
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 340 144" fill="none">
      <line x1="90" y1="30" x2="155" y2="72" stroke="#d1fae5" strokeWidth="1.5" />
      <line x1="90" y1="72" x2="155" y2="72" stroke="#d1fae5" strokeWidth="1.5" />
      <line x1="90" y1="114" x2="155" y2="72" stroke="#d1fae5" strokeWidth="1.5" />
      <line x1="215" y1="72" x2="270" y2="22" stroke="#d1fae5" strokeWidth="1.5" />
      <line x1="215" y1="72" x2="270" y2="50" stroke="#d1fae5" strokeWidth="1.5" />
      <line x1="215" y1="72" x2="270" y2="90" stroke="#d1fae5" strokeWidth="1.5" />
      <line x1="215" y1="72" x2="270" y2="118" stroke="#d1fae5" strokeWidth="1.5" />
      {[[90,30],[90,72],[90,114],[270,22],[270,50],[270,90],[270,118]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="#6ee7b7" />
      ))}
    </svg>
    {/* Left nodes */}
    {[["First Law","(Inertia)",30],["Second Law","(F = ma)",72],["Third Law","(Action-Reaction)",114]].map(([t,s,y]) => (
      <div key={String(y)} className="absolute left-0 text-center" style={{top: Number(y)-12, width:82}}>
        <div className="inline-flex flex-col items-center justify-center bg-white border border-slate-200 rounded-md px-1.5 py-0.5 shadow-sm">
          <span className="text-[6px] font-bold text-slate-700">{t}</span>
          <span className="text-[5px] text-slate-400">{s}</span>
        </div>
      </div>
    ))}
    {/* Center node */}
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
      <div className="w-16 h-10 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg">
        <span className="text-[6px] font-extrabold text-white text-center leading-tight">Newton's<br/>Laws of<br/>Motion</span>
      </div>
    </div>
    {/* Right nodes */}
    {[["Applications",22],["Real-World Examples",50],["Limitations",90],["Related Concepts",118]].map(([label,y],i) => (
      <div key={i} className="absolute right-0 text-center" style={{top: Number(y)-12, width:64}}>
        <div className="inline-flex flex-col items-center justify-center bg-white border border-slate-200 rounded-md px-1 py-0.5 shadow-sm w-full">
          <span className="text-[6px] font-bold text-slate-700 leading-tight text-center">{label}</span>
        </div>
      </div>
    ))}
  </div>
);

/* ─── 5. Videos Mockup ───────────────────────────────────────────── */
export const VideosMockup = () => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-1 mb-1.5">
      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      <span className="text-[7px] font-bold text-emerald-600">AI Recommended</span>
    </div>
    <div className="flex gap-2">
      {[
        {dur:"12:45",title:"Newton's Laws of Motion Explained",ch:"Khan Academy",bg:"bg-gradient-to-br from-slate-700 to-slate-900"},
        {dur:"9:18",title:"Work, Energy and Power in Physics",ch:"The Organic Chemistry Tutor",bg:"bg-gradient-to-br from-orange-400 to-amber-600"},
        {dur:"15:30",title:"Kinetic vs Potential Energy Full Concept",ch:"Physics Galaxy",bg:"bg-gradient-to-br from-slate-600 to-slate-800"},
      ].map((v,i) => (
        <div key={i} className="flex-1 min-w-0 cursor-pointer group">
          <div className={`${v.bg} rounded-lg aspect-video flex items-center justify-center relative overflow-hidden mb-1 shadow-sm`}>
            <span className="text-white text-base opacity-40 group-hover:opacity-80 transition-opacity">▶</span>
            <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[5px] font-bold px-1 py-0.5 rounded">{v.dur}</div>
          </div>
          <p className="text-[6px] font-bold text-slate-800 leading-tight mb-0.5 truncate">{v.title}</p>
          <p className="text-[6px] text-slate-400 font-medium truncate">{v.ch}</p>
        </div>
      ))}
    </div>
  </div>
);

/* ─── 6. Package Mockup ──────────────────────────────────────────── */
export const PackageMockup = () => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-[8px] font-extrabold text-slate-800">Chapter 1: Fundamentals of Physics</span>
      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[6px] font-extrabold rounded-full border border-emerald-200">Published</span>
    </div>
    <div className="grid grid-cols-2 gap-1.5">
      {[
        {icon:FileText,label:"Lecture PDF",sub:"Original Material",color:"text-red-500 bg-red-50"},
        {icon:BookOpen,label:"Summary",sub:"Key Points",color:"text-emerald-600 bg-emerald-50"},
        {icon:HelpCircle,label:"Quiz",sub:"10 Questions",color:"text-violet-600 bg-violet-50"},
        {icon:Network,label:"Mind Map",sub:"Visual Overview",color:"text-blue-600 bg-blue-50"},
      ].map(({icon:Icon,label,sub,color}) => (
        <div key={label} className="bg-white border border-slate-100 rounded-lg p-1.5 flex items-center gap-1.5 shadow-sm">
          <div className={`w-5 h-5 rounded-md ${color.split(' ')[1]} flex items-center justify-center shrink-0`}>
            <Icon className={`w-3 h-3 ${color.split(' ')[0]}`} />
          </div>
          <div>
            <div className="text-[7px] font-bold text-slate-800">{label}</div>
            <div className="text-[6px] text-slate-400">{sub}</div>
          </div>
        </div>
      ))}
    </div>
    <div className="text-[6px] font-semibold text-slate-400">Workspace Link</div>
    <div className="flex items-center gap-2 bg-slate-900 rounded-lg px-2 py-1.5">
      <Link2 className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
      <span className="text-[7px] text-slate-400 flex-1">unimind.ai/w/phy101-ch1</span>
      <div className="flex -space-x-1 mr-1">
        {["bg-blue-400","bg-green-400","bg-purple-400"].map((c,i) => (
          <div key={i} className={`w-3.5 h-3.5 rounded-full ${c} border border-slate-900`} />
        ))}
        <div className="w-3.5 h-3.5 rounded-full bg-slate-600 border border-slate-900 flex items-center justify-center text-[4px] text-white font-bold">+24</div>
      </div>
      <button className="px-1.5 py-0.5 bg-emerald-600 text-white text-[6px] font-extrabold rounded-md">Copy Link</button>
    </div>
  </div>
);
