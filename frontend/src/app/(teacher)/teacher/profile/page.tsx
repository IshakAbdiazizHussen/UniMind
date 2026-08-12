"use client";

import { Building2, Mail, ShieldCheck, UserCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type ProfileResponse = {
  fullName: string;
  avatarUrl?: string | null;
  email: string;
  facultyName: string;
  role: "TEACHER";
};

export default function TeacherProfilePage() {
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/teacher/profile", {
          method: "GET",
          cache: "no-store"
        });
        const payload = (await response.json().catch(() => null)) as ProfileResponse | { error?: string } | null;
        if (!response.ok || !payload || !("fullName" in payload)) {
          setError((payload as { error?: string } | null)?.error ?? "Failed to load profile");
          return;
        }
        setProfile(payload);
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  const initials = useMemo(() => {
    const name = profile?.fullName?.trim() ?? "";
    if (!name) {
      return "T";
    }
    const parts = name.split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] ?? "";
    const second = parts[1]?.[0] ?? "";
    return `${first}${second}`.toUpperCase() || "T";
  }, [profile?.fullName]);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-border bg-white p-8 shadow-sm animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1">Account Settings</p>
        <h1 className="text-3xl font-bold tracking-tighter text-foreground uppercase">My Profile</h1>
        <p className="mt-2 text-muted-foreground font-medium">View and manage your account details.</p>
      </section>

      {error ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-[11px] font-bold uppercase tracking-tight text-destructive">
          {error}
        </div>
      ) : null}

      <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
        {loading ? (
          <div className="space-y-4">
            <div className="h-16 w-16 animate-pulse rounded-full bg-slate-100" />
            <div className="h-5 w-48 animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col items-center rounded-xl border border-border bg-slate-50 p-6">
              {profile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.fullName} avatar`}
                  className="mb-4 h-24 w-24 rounded-full border-4 border-white shadow-sm object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary text-3xl font-bold text-white shadow-sm">
                  {initials}
                </div>
              )}
              <p className="text-lg font-bold text-foreground uppercase tracking-tight">{profile?.fullName ?? "Teacher"}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mt-1">{profile?.role ?? "Teacher"}</p>
            </div>

            <div className="space-y-4">
              <Field icon={<UserCircle2 className="h-4 w-4" />} label="Full Name" value={profile?.fullName ?? "-"} />
              <Field icon={<Mail className="h-4 w-4" />} label="Email Address" value={profile?.email ?? "-"} />
              <Field icon={<Building2 className="h-4 w-4" />} label="Faculty / Department" value={profile?.facultyName ?? "-"} />
              <Field icon={<ShieldCheck className="h-4 w-4" />} label="Account Type" value={profile?.role ?? "Teacher"} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border px-6 py-4 bg-white shadow-sm ring-1 ring-slate-900/[0.02]">
      <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </div>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  );
}
