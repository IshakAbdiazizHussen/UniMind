"use client";

import { Lock, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { AuthSplitLayout } from "@/components/auth-split-layout";

type LoginApiResponse = {
  user?: {
    role: "STUDENT" | "TEACHER";
  };
  error?: string;
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (input: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: string | number;
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
            }
          ) => void;
        };
      };
    };
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const googleButtonRef = useRef<HTMLDivElement | null>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!googleClientId) {
      return;
    }

    const scriptId = "google-identity-script";
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!existing) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.head.appendChild(script);
    } else if (window.google && googleButtonRef.current) {
      initializeGoogle();
    }

    function initializeGoogle() {
      const clientId = googleClientId;
      if (!window.google || !googleButtonRef.current || !clientId) {
        return;
      }

      googleButtonRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            setError("Google sign-in failed");
            return;
          }

          setLoading(true);
          setError("");
          try {
            const authResponse = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ idToken: response.credential })
            });

            const payload = (await authResponse.json().catch(() => null)) as LoginApiResponse | null;
            if (!authResponse.ok || !payload?.user) {
              setError(payload?.error ?? "Google sign-in failed");
              return;
            }

            if (payload.user.role === "TEACHER") {
              router.replace("/teacher");
            } else {
              router.replace("/student");
            }
          } finally {
            setLoading(false);
          }
        }
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        width: 360,
        text: "signin_with"
      });
    }
  }, [googleClientId, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const payload = (await response.json().catch(() => null)) as LoginApiResponse | null;
      if (!response.ok || !payload?.user) {
        setError(payload?.error ?? "Unable to sign in");
        return;
      }

      if (payload.user.role === "TEACHER") {
        router.replace("/teacher");
      } else {
        router.replace("/student");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitLayout title="Sign In" subtitle="Access your course materials and AI study tools.">
      <div className="space-y-6 animate-fade-in" style={{ animationDelay: "0.4s" }}>
        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground ml-1">Email Address</label>
              <div className="group relative flex items-center transition-all duration-200">
                <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@university.edu"
                  className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-4 text-sm ring-offset-white placeholder:text-muted-foreground input-focus-ring font-bold text-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Password</label>
                <button type="button" className="text-[10px] font-bold uppercase tracking-widest text-primary hover:opacity-80 transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="group relative flex items-center transition-all duration-200">
                <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-4 text-sm ring-offset-white placeholder:text-muted-foreground input-focus-ring font-bold text-foreground"
                />
              </div>
            </div>
          </div>


          {error ? (
            <div className="animate-fade-in flex items-center gap-2 rounded-xl bg-destructive/5 p-4 text-[10px] font-bold uppercase tracking-tight text-destructive border border-destructive/20">
              <ShieldCheck className="h-4 w-4" />
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="group relative w-full overflow-hidden rounded-xl bg-primary py-4 text-[10px] font-bold uppercase tracking-[0.3em] text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 shadow-sm"
          >
            <div className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                "Sign In Now"
              )}
            </div>
          </button>

          {googleClientId ? (
            <div className="space-y-4">
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-border"></div>
                <span className="mx-4 flex-shrink text-[9px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Or sign in with</span>
                <div className="flex-grow border-t border-border"></div>
              </div>
              <div className="flex justify-center transition-transform hover:scale-[1.01]" ref={googleButtonRef} />
            </div>
          ) : null}

          <div className="pt-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-tight text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-bold text-primary hover:opacity-80 transition-opacity">
                Join UniMind Today
              </Link>
            </p>
          </div>
        </form>
      </div>
    </AuthSplitLayout>
  );
}
