"use client";

import { useStudentProfileQuery } from "@/lib/queries/student";

export default function StudentProfilePage() {
  const { data, isLoading, isError, error } = useStudentProfileQuery();

  if (isLoading) {
    return <div className="h-32 animate-pulse rounded-xl border border-border bg-muted/30" />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        {(error as Error | undefined)?.message ?? "Failed to load profile"}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-background p-6 shadow-sm">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Profile</h1>
      <div className="mt-5 flex items-center gap-4 rounded-xl border border-border bg-muted/20 p-4">
        <img
          src={data.avatarUrl ?? ""}
          alt={data.fullName}
          className="h-16 w-16 rounded-full border border-border object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-foreground">{data.fullName}</p>
          <p className="truncate text-sm text-muted-foreground">{data.email}</p>
        </div>
      </div>
      <div className="mt-4 space-y-2 text-sm">
        <p>
          <span className="font-semibold text-foreground">Name:</span>{" "}
          <span className="text-muted-foreground">{data.fullName}</span>
        </p>
        <p>
          <span className="font-semibold text-foreground">Email:</span>{" "}
          <span className="text-muted-foreground">{data.email}</span>
        </p>
        <p>
          <span className="font-semibold text-foreground">Faculty:</span>{" "}
          <span className="text-muted-foreground">{data.facultyName ?? "Faculty"}</span>
        </p>
        <p>
          <span className="font-semibold text-foreground">Role:</span>{" "}
          <span className="text-muted-foreground">{data.role}</span>
        </p>
      </div>
    </div>
  );
}
