import Link from "next/link";
import { Brain, Home, LogIn, SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center">
        <div className="w-full rounded-2xl border border-border bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Brain className="h-7 w-7" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Error 404</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Page Not Found</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            The page you requested does not exist or may have been moved. Use one of the options below to continue. 
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
            <Link
              href="/student"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <SearchX className="h-4 w-4" />
              Continue
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
