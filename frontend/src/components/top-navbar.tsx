import { Activity, Brain, Globe } from "lucide-react";

export function TopNavbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 lg:px-12">
        <div className="flex items-center gap-3 transition-transform hover:scale-[1.01] cursor-pointer group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground shadow-sm group-hover:bg-primary transition-all duration-300">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tighter text-foreground uppercase">UniMind</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary -mt-1">AI Platform</span>
          </div>
        </div>
      </div>
    </header>
  );
}
