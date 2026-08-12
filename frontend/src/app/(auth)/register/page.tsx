"use client";

import { Building2, ChevronLeft, ChevronRight, Lock, Mail, User, UserCog } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AuthSplitLayout } from "@/components/auth-split-layout";

type RegisterApiResponse = {
  user?: {
    role: "STUDENT" | "TEACHER";
  };
  error?: string;
};

type Step = 1 | 2;

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [facultyId, setFacultyId] = useState("");
  const [semesterId, setSemesterId] = useState("");

  const [faculties, setFaculties] = useState<Array<{ id: string; name: string }>>([]);
  const [semesters, setSemesters] = useState<Array<{ id: string; name: string; facultyId: string }>>([]);
  const [loadingFaculties, setLoadingFaculties] = useState(true);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [metaError, setMetaError] = useState("");

  const canSelectSemester = useMemo(
    () => role === "STUDENT" && !!facultyId && !loadingSemesters && semesters.length > 0,
    [role, facultyId, loadingSemesters, semesters.length]
  );

  useEffect(() => {
    async function loadFaculties() {
      setLoadingFaculties(true);
      setMetaError("");
      try {
        const response = await fetch("/api/meta/faculties");
        const payload = (await response.json().catch(() => [])) as Array<{ id: string; name: string }>;
        if (!response.ok) {
          setMetaError("Unable to load faculties");
          return;
        }
        setFaculties(payload);
      } finally {
        setLoadingFaculties(false);
      }
    }
    void loadFaculties();
  }, []);

  useEffect(() => {
    setSemesterId("");
    setSemesters([]);
    if (!facultyId || role !== "STUDENT" || step !== 2) {
      return;
    }

    async function loadSemesters() {
      setLoadingSemesters(true);
      setMetaError("");
      try {
        const response = await fetch(`/api/meta/semesters?facultyId=${encodeURIComponent(facultyId)}`);
        const payload = (await response.json().catch(() => [])) as Array<{
          id: string;
          name: string;
          facultyId: string;
        }>;
        if (!response.ok) {
          setMetaError("Unable to load semesters");
          return;
        }
        setSemesters(payload);
      } finally {
        setLoadingSemesters(false);
      }
    }

    void loadSemesters();
  }, [facultyId, role, step]);

  function goToStepTwo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!fullName.trim() || !email.trim() || !password) {
      setError("Please complete all personal fields");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setStep(2);
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!facultyId) {
      setError("Please select a faculty");
      return;
    }
    if (role === "STUDENT" && !semesterId) {
      setError("Please select a semester");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role,
          facultyId,
          semesterId: role === "STUDENT" ? semesterId : undefined
        })
      });

      const payload = (await response.json().catch(() => null)) as RegisterApiResponse | null;
      if (!response.ok || !payload?.user) {
        setError(payload?.error ?? "Unable to create account");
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
    <AuthSplitLayout title={step === 1 ? "Set Up Profile" : "Faculty Information"} subtitle={`Onboarding: Step ${step} of 2`}>
      <div className="space-y-6 animate-fade-in" style={{ animationDelay: "0.4s" }}>
        <div className="relative overflow-hidden rounded-xl border border-border bg-white shadow-sm">
          <div className="absolute top-0 left-0 h-1.5 w-full bg-slate-50">
            <div
              className={`h-full bg-primary transition-all duration-700 ease-out ${step === 1 ? "w-1/2" : "w-full"}`}
            />
          </div>

          <div className="p-8">
            <div className="mb-8 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Registration</p>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Step {step}</span>
            </div>

            {step === 1 ? (
              <form className="space-y-5" onSubmit={goToStepTwo}>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground ml-1">Full Name</label>
                    <div className="group relative flex items-center transition-all duration-200">
                      <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                        <User className="h-5 w-5" />
                      </div>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Abdullahi Aden"
                        className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-4 text-sm ring-offset-white placeholder:text-muted-foreground input-focus-ring font-bold text-foreground"
                      />
                    </div>
                  </div>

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
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aden@university.edu"
                        className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-4 text-sm ring-offset-white placeholder:text-muted-foreground input-focus-ring font-bold text-foreground"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground ml-1">Create Password</label>
                    <div className="group relative flex items-center transition-all duration-200">
                      <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                        <Lock className="h-5 w-5" />
                      </div>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-4 text-sm ring-offset-white placeholder:text-muted-foreground input-focus-ring font-bold text-foreground"
                      />
                    </div>
                  </div>
                </div>

                {error ? (
                  <div className="animate-fade-in flex items-center gap-2 rounded-xl bg-destructive/5 p-4 text-[10px] font-bold uppercase tracking-tight text-destructive border border-destructive/20">
                    {error}
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="group relative w-full overflow-hidden rounded-xl bg-primary py-4 text-[10px] font-bold uppercase tracking-widest text-white transition-all hover:opacity-90 active:scale-[0.98] shadow-sm"
                >
                  <div className="relative z-10 flex items-center justify-center gap-2">
                    Next Step <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              </form>
            ) : (
              <form className="space-y-5" onSubmit={submitRegistration}>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">I am a...</label>
                    <div className="group relative flex items-center transition-all duration-200">
                      <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                        <UserCog className="h-5 w-5" />
                      </div>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as "STUDENT" | "TEACHER")}
                        className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-10 text-sm font-bold text-foreground outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/10 focus:border-primary/50 transition-all"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="TEACHER">Teacher</option>
                      </select>
                      <div className="pointer-events-none absolute right-3 text-muted-foreground">
                        <ChevronRight className="h-4 w-4 rotate-90" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">Faculty</label>
                    <div className="group relative flex items-center transition-all duration-200">
                      <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <select
                        required
                        value={facultyId}
                        onChange={(e) => setFacultyId(e.target.value)}
                        disabled={loadingFaculties}
                        className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-10 text-sm font-bold text-foreground outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/10 focus:border-primary/50 transition-all disabled:opacity-50"
                      >
                        <option value="" disabled>{loadingFaculties ? "Loading..." : "Select Faculty"}</option>
                        {faculties.map((faculty) => (
                          <option key={faculty.id} value={faculty.id}>
                            {faculty.name}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute right-3 text-muted-foreground">
                        <ChevronRight className="h-4 w-4 rotate-90" />
                      </div>
                    </div>
                  </div>

                  {role === "STUDENT" ? (
                    <div className="space-y-1.5 animate-fade-in">
                      <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">Semester</label>
                      <div className="group relative flex items-center transition-all duration-200">
                        <div className="absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors">
                          <ChevronRight className="h-5 w-5" />
                        </div>
                        <select
                          required
                          value={semesterId}
                          onChange={(e) => setSemesterId(e.target.value)}
                          disabled={!canSelectSemester}
                          className="w-full rounded-xl border border-border bg-slate-50/50 py-3 pl-11 pr-10 text-sm font-bold text-foreground outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/10 focus:border-primary/50 transition-all disabled:opacity-50"
                        >
                          <option value="" disabled>
                            {!facultyId
                              ? "Select a faculty first"
                              : loadingSemesters
                                ? "Syncing..."
                                : semesters.length
                                  ? "Select Semester"
                                  : "No semesters found"}
                          </option>
                          {semesters.map((semester) => (
                            <option key={semester.id} value={semester.id}>
                              {semester.name}
                            </option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute right-3 text-muted-foreground">
                          <ChevronRight className="h-4 w-4 rotate-90" />
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {metaError ? <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">{metaError}</p> : null}
                {error ? (
                  <div className="animate-fade-in flex items-center gap-2 rounded-xl bg-destructive/5 p-4 text-[10px] font-bold uppercase tracking-tight text-destructive border border-destructive/20">
                    {error}
                  </div>
                ) : null}

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex aspect-square items-center justify-center rounded-xl border border-border bg-white p-3 text-muted-foreground hover:text-foreground transition-all active:scale-95"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="submit"
                    disabled={loading || loadingFaculties || (role === "STUDENT" && loadingSemesters)}
                    className="flex-1 rounded-xl bg-primary py-4 text-[10px] font-bold uppercase tracking-widest text-white transition-all hover:opacity-90 active:scale-[0.98] shadow-sm disabled:opacity-50"
                  >
                    {loading ? "Creating account..." : "Complete Registration"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-tight text-muted-foreground">
            Existing member?{" "}
            <Link href="/login" className="font-bold text-primary hover:opacity-80 transition-opacity">
              Sign In to Portal
            </Link>
          </p>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
