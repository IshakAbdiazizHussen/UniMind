import { extractBackendError } from "@/lib/backend-error";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type RequestBody = {
  force?: boolean;
  questionCount?: number;
  difficulty?: "easy" | "medium" | "hard";
};

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Chapter id is required" }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as RequestBody | null;
  const force = body?.force === true;
  const questionCount = body?.questionCount;
  const difficulty = body?.difficulty;

  const payload: RequestBody = {};
  if (typeof questionCount === "number") {
    payload.questionCount = questionCount;
  }
  if (difficulty) {
    payload.difficulty = difficulty;
  }

  const response = await fetch(
    `${getBackendBaseUrl()}/chapters/${id}/generate-quiz${force ? "?force=true" : ""}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "content-type": "application/json"
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    }
  );

  const responseBody = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = extractBackendError(responseBody, "Failed to generate quiz");
    return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: response.status || 500 });
  }

  return NextResponse.json(responseBody);
}
