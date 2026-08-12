"use client";

import { LogoutButton } from "@/components/logout-button";
import { useStudentProfileQuery } from "@/lib/queries/student";
import {
  BookOpen,
  Brain,
  HelpCircle,
  Home,
  Menu,
  Search,
  UserCircle2,
  X
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type StudentShellProps = {
  children: React.ReactNode;
};

const navItems = [
  { label: "Dashboard", href: "/student", icon: Home },
  { label: "My Courses", href: "/student/courses", icon: BookOpen },
  { label: "Profile", href: "/student/profile", icon: UserCircle2 }
];

export function StudentShell({ children }: StudentShellProps) {
  const pathname = usePathname();
  const { data: profile } = useStudentProfileQuery();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const initials = useMemo(() => getInitials(profile?.fullName ?? "Student"), [profile?.fullName]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <main className="min-h-screen bg-slate-50/70">
      <div className="mx-auto grid min-h-screen w-full max-w-[1680px] grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="fixed bottom-0 left-0 z-40 hidden w-[260px] border-r border-border bg-background lg:block lg:sticky lg:top-0 lg:h-screen xl:w-[280px]">
          <SidebarContent pathname={pathname} profile={profile} initials={initials} />
        </aside>

        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            />
            <aside className="absolute left-0 top-0 h-full w-[85vw] max-w-[290px] border-r border-border bg-background shadow-xl">
              <SidebarContent
                pathname={pathname}
                profile={profile}
                initials={initials}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </aside>
          </div>
        ) : null}

        <section className="flex min-h-screen min-w-0 flex-col overflow-hidden">
          <header className="sticky top-0 z-30 border-b border-border bg-background/92 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMobileMenuOpen((current) => !current)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground shadow-sm lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <Link href="/student" className="flex items-center gap-2 lg:hidden">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Brain className="h-5 w-5" />
                </div>
                <span className="text-base font-bold tracking-tight text-foreground">UniMind</span>
              </Link>
              <div className="relative order-last w-full sm:order-none sm:w-auto sm:flex-1 sm:max-w-xl">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search courses, materials, or chapters..."
                  className="h-10 w-full rounded-xl border border-border bg-white pl-9 pr-3 text-sm text-foreground shadow-sm outline-none placeholder:text-muted-foreground transition focus:border-primary/35 focus:ring-4 focus:ring-primary/5"
                />
              </div>
              <div className="ml-auto hidden items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground md:flex">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {profile?.role === "STUDENT" ? "Student Access" : "Access"}
              </div>
            </div>
          </header>

          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-[1440px]">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}

function SidebarContent({
  pathname,
  profile,
  initials,
  onNavigate
}: {
  pathname: string;
  profile: { fullName: string; email: string; avatarUrl: string | null; role: "TEACHER" | "STUDENT" } | undefined;
  initials: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col p-5 xl:p-6">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Brain className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground leading-none">UniMind</h2>
          <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.3em] text-primary">Academic Assistant</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/student"
              ? pathname === "/student"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl border border-border bg-muted/40 p-4">
        <div className="mb-4 flex items-center gap-3">
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              className="h-10 w-10 rounded-full border border-border object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-sm font-bold text-primary">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{profile?.fullName ?? "Student"}</p>
            <p className="truncate text-xs text-muted-foreground">{profile?.email ?? ""}</p>
          </div>
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return "S";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}
