import { Brain, ShieldCheck, Sparkles, Zap } from "lucide-react";

type AuthSplitLayoutProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthSplitLayout({ title, subtitle, children }: AuthSplitLayoutProps) {
  return (
    <main className="min-h-screen bg-background px-4 py-8 lg:py-12 flex items-center justify-center">
      <div className="mx-auto grid min-h-[600px] w-full max-w-6xl grid-cols-1 overflow-hidden rounded-xl border border-border bg-white shadow-sm lg:grid-cols-[1.1fr_1fr] animate-fade-in">
        {/* Side Panel - Solid Brand Aesthetic */}
        <section className="relative hidden bg-primary p-12 text-white lg:flex lg:flex-col overflow-hidden">
          <div className="relative z-10 mb-12 flex items-center gap-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-md border border-white/20 shadow-inner">
              <Brain className="h-7 w-7 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tighter text-white uppercase">UniMind</h2>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">AI-Powered Learning Platform</p>
            </div>
          </div>

          <div className="relative z-10 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <h3 className="text-2xl font-bold leading-tight text-white uppercase tracking-tight">
              Master your curriculum with evidence-based AI.
            </h3>
            <p className="mt-4 max-w-sm text-lg text-white/70 font-medium leading-relaxed">
              Transform complex chapters into structured study guides and get answers strictly grounded in your course materials.
            </p>
          </div>

          <div className="relative z-10 mt-12 space-y-6">
            {[
              { icon: ShieldCheck, title: "Traceable Answers", desc: "Every answer is linked directly to your course material.", delay: "0.3s" },
              { icon: Sparkles, title: "Smart Summaries", desc: "Get clear explanations and key points for every chapter.", delay: "0.4s" },
              { icon: Zap, title: "Reliable Study Help", desc: "Accurate information with no AI hallucinations.", delay: "0.5s" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4 animate-fade-in" style={{ animationDelay: item.delay }}>
                <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/10">
                  <item.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-bold uppercase tracking-tight text-white">{item.title}</p>
                  <p className="text-sm leading-relaxed text-white/60 font-medium">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 mt-auto pt-8 text-[9px] font-bold tracking-[0.3em] text-white/30 uppercase">
            &copy; {new Date().getFullYear()} UniMind Global &bull; Academic AI Platform
          </div>
        </section>

        {/* Content Panel */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16 bg-white animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <div className="w-full max-w-[420px]">
            <div className="mb-10 text-center lg:text-left">
              <h1 className="text-4xl font-bold tracking-tighter text-foreground uppercase">{title}</h1>
              <p className="mt-3 text-muted-foreground font-medium">{subtitle}</p>
            </div>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
