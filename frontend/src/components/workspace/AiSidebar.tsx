"use client";

import { Send, Sparkles, Loader2, MessageSquare, Info, History } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

type Message = {
  id: string;
  role: "student" | "assistant";
  text: string;
  confidence?: "low" | "medium" | "high";
};

type AiSidebarProps = {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  starterPrompts: string[];
};

export function AiSidebar({ messages, isLoading, onSendMessage, starterPrompts }: AiSidebarProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput("");
  };

  return (
    <div className="flex h-full flex-col bg-white border-l border-border shadow-[ -10px_0_30px_-15px_rgba(0,0,0,0.03)]">
      {/* AI Header */}
      <div className="p-6 border-b border-border bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">UniMind AI Copilot</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">UniMind Intelligence</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {messages.length === 0 && (
          <div className="space-y-6 py-4">
            <div className="rounded-2xl bg-primary/5 border border-primary/10 p-5">
              <p className="text-sm text-primary-foreground/0 font-medium text-foreground leading-relaxed">
                Hello! I'm your AI study assistant. I've analyzed this chapter and can help you clarify complex topics, generate examples, or prepare for exams.
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <MessageSquare className="h-3 w-3" />
                Suggested Queries
              </p>
              <div className="flex flex-col gap-2">
                {starterPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => onSendMessage(prompt)}
                    className="text-left text-xs p-3 rounded-xl border border-border bg-white hover:border-primary/30 hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "student" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${m.role === "student"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 border border-border text-foreground"
                  }`}
              >
                {m.text}
                {m.role === "assistant" && m.confidence === "low" && (
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-amber-600 bg-amber-50 rounded-md px-2 py-1 border border-amber-100">
                    <Info className="h-3 w-3" />
                    Checking source material...
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-muted/50 border border-border rounded-2xl px-4 py-3">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-border bg-slate-50/50">
        <form onSubmit={handleSubmit} className="relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about this chapter..."
            className="w-full bg-white border border-border rounded-2xl pl-4 pr-12 py-4 text-sm outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-lg shadow-primary/20"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-3 text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
          <Sparkles className="h-3 w-3" />
          AI responses are based on your chapter content.
        </p>
      </div>
    </div>
  );
}
