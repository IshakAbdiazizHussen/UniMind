"use client";

import { LogoutButton } from "@/components/logout-button";
import { useTeacherProfileQuery } from "@/lib/queries/teacher";
import { BookOpen, Brain, LayoutDashboard, Menu, UserCircle2, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type TeacherShellProps = {
  children: React.ReactNode;
};

const navItems = [
  { label: "Dashboard", href: "/teacher", icon: LayoutDashboard },
  { label: "My Courses", href: "/teacher/courses", icon: BookOpen },
  { label: "Profile", href: "/teacher/profile", icon: UserCircle2 }
];

export function TeacherShell({ children }: TeacherShellProps) {
  const pathname = usePathname();
  const headerMeta = getHeaderMeta(pathname);
  const { data: profile } = useTeacherProfileQuery();
  const initials = useMemo(() => getInitials(profile?.fullName ?? "Teacher"), [profile?.fullName]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <main className="min-h-screen bg-background">
      <div
        className="mx-auto grid min-h-screen w-full max-w-[1600px] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]"
        style={{ ["--navbar-primary" as string]: "#167337" }}
      >
        {/* Sidebar */}
        <aside className="fixed bottom-0 left-0 z-40 hidden w-[280px] border-r border-border bg-background lg:block lg:sticky lg:top-0 lg:h-screen">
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
            <aside className="absolute left-0 top-0 h-full w-[290px] border-r border-border bg-background shadow-xl">
              <SidebarContent
                pathname={pathname}
                profile={profile}
                initials={initials}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </aside>
          </div>
        ) : null}

        {/* Main Content Area */}
        <section className="flex min-h-screen flex-col overflow-hidden">
          <header className="sticky top-0 z-30 border-b border-border bg-background/80 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-3 animate-fade-in">
                <button
                  type="button"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  onClick={() => setMobileMenuOpen((current) => !current)}
                  className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground shadow-sm lg:hidden"
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
                <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--navbar-primary)]">{headerMeta.eyebrow}</p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-foreground">{headerMeta.title}</h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 rounded-full bg-background px-3 py-1.5 border border-border shadow-sm">
                  <div className="h-2 w-2 rounded-full bg-[var(--navbar-primary)] animate-pulse" />
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.1em]">Online</span>
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 p-6 lg:p-8 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="mx-auto w-full max-w-7xl">
              {children}
            </div>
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
    <div className="flex h-full flex-col p-6">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--navbar-primary)] text-primary-foreground shadow-sm">
          <Brain className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground leading-none">UniMind</h2>
          <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.3em] text-[var(--navbar-primary)]">AI Assistant</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        <p className="mb-6 px-2 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Menu</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3.5 text-xs font-semibold tracking-wide transition-all duration-300 ${isActive
                ? "bg-[var(--navbar-primary)] text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
            >
              <Icon
                className={`h-5 w-5 transition-colors duration-300 ${isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-[var(--navbar-primary)]"
                  }`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-8">
        <div className="rounded-xl border border-border bg-muted/40 p-6">
          <div className="flex items-center gap-3 mb-4">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="h-10 w-10 rounded-full border border-border object-cover shadow-sm"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center text-[var(--navbar-primary)] border border-border shadow-sm text-sm font-bold">
                {initials}
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-foreground truncate">{profile?.fullName ?? "Teacher Account"}</p>
              <p className="text-[10px] text-muted-foreground font-medium truncate italic">
                {profile?.role === "TEACHER" ? "Verified Teacher" : "Verified User"}
              </p>
              {profile?.email ? (
                <p className="mt-0.5 text-[10px] text-muted-foreground truncate">{profile.email}</p>
              ) : null}
            </div>
          </div>
          <LogoutButton />
        </div>
        <div className="mt-6 px-2 text-[9px] font-bold uppercase tracking-[0.3em] text-muted-foreground/30 text-center">
          &copy; 2026 UniMind Learning
        </div>
      </div>
    </div>
  );
}

function getHeaderMeta(pathname: string): { eyebrow: string; title: string } {
  if (pathname.startsWith("/teacher/courses")) {
    if (pathname === "/teacher/courses/new") {
      return { eyebrow: "Management", title: "Create New Course" };
    }
    if (/^\/teacher\/courses\/[^/]+\/upload$/.test(pathname)) {
      return { eyebrow: "Content", title: "Upload Chapter" };
    }
    if (/^\/teacher\/courses\/[^/]+\/processing\/[^/]+$/.test(pathname)) {
      return { eyebrow: "AI Pipeline", title: "Processing Status" };
    }
    if (/^\/teacher\/courses\/[^/]+$/.test(pathname)) {
      return { eyebrow: "Course Management", title: "Course Details" };
    }
    return { eyebrow: "Portfolio", title: "My Courses" };
  }
  if (pathname.startsWith("/teacher/profile")) {
    return { eyebrow: "Account", title: "Profile Settings" };
  }
  return { eyebrow: "Dashboard", title: "Teacher Dashboard" };
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) {
    return "T";
  }
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}
