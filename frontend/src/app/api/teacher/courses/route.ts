import { AuthUser } from "@/lib/auth-types";
import { getBackendBaseUrl } from "@/lib/backend-url";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type SemesterRecord = {
  id: string;
  name: string;
  facultyId: string;
};

type CourseTemplateRecord = {
  id: string;
  name: string;
  facultyId: string;
};

type ErrorBody = {
  message?: string | string[];
};

function extractMessage(body: unknown, fallback: string): string {
  const payload = body as ErrorBody | null;
  if (!payload?.message) {
    return fallback;
  }
  return Array.isArray(payload.message) ? payload.message.join(", ") : payload.message;
}

async function getTeacherContext(token: string) {
  const meResponse = await fetch(`${getBackendBaseUrl()}/auth/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });

  if (!meResponse.ok) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const me = (await meResponse.json()) as AuthUser & { fullName?: string };
  if (me.role !== "TEACHER") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { me };
}

export async function GET() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const context = await getTeacherContext(token);
  if ("error" in context) {
    return context.error;
  }

  const semestersResponse = await fetch(
    `${getBackendBaseUrl()}/semesters?facultyId=${encodeURIComponent(context.me.facultyId)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    }
  );

  const semestersBody = (await semestersResponse.json().catch(() => [])) as SemesterRecord[] | ErrorBody;
  if (!semestersResponse.ok) {
    return NextResponse.json(
      { error: extractMessage(semestersBody, "Failed to load semesters") },
      { status: semestersResponse.status }
    );
  }

  return NextResponse.json({
    teacher: {
      fullName: context.me.fullName ?? "Teacher",
      facultyId: context.me.facultyId
    },
    semesters: semestersBody as SemesterRecord[]
  });
}

export async function POST(request: NextRequest) {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const context = await getTeacherContext(token);
  if ("error" in context) {
    return context.error;
  }

  const body = (await request.json().catch(() => null)) as
    | { courseName?: string; semesterId?: string; courseCode?: string }
    | null;
  const courseName = body?.courseName?.trim() ?? "";
  const semesterId = body?.semesterId?.trim() ?? "";

  if (!courseName || !semesterId) {
    return NextResponse.json({ error: "courseName and semesterId are required" }, { status: 400 });
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    "content-type": "application/json"
  };

  let templateId = "";
  const templateCreateResponse = await fetch(`${getBackendBaseUrl()}/course-templates`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: courseName,
      facultyId: context.me.facultyId
    }),
    cache: "no-store"
  });

  const templateBody = (await templateCreateResponse.json().catch(() => null)) as
    | CourseTemplateRecord
    | ErrorBody
    | null;

  if (templateCreateResponse.ok && templateBody && "id" in templateBody) {
    templateId = templateBody.id;
  } else if (templateCreateResponse.status === 409) {
    const listResponse = await fetch(
      `${getBackendBaseUrl()}/course-templates?facultyId=${encodeURIComponent(context.me.facultyId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
      }
    );
    const listBody = (await listResponse.json().catch(() => [])) as CourseTemplateRecord[] | ErrorBody;
    if (!listResponse.ok) {
      return NextResponse.json(
        { error: extractMessage(listBody, "Failed to reuse existing template") },
        { status: listResponse.status }
      );
    }
    const matchedTemplate = (listBody as CourseTemplateRecord[]).find(
      (template) => template.name.trim().toLowerCase() === courseName.toLowerCase()
    );
    if (!matchedTemplate) {
      return NextResponse.json(
        { error: extractMessage(templateBody, "Course template already exists") },
        { status: 409 }
      );
    }
    templateId = matchedTemplate.id;
  } else {
    return NextResponse.json(
      { error: extractMessage(templateBody, "Failed to create course template") },
      { status: templateCreateResponse.status || 500 }
    );
  }

  const instanceResponse = await fetch(`${getBackendBaseUrl()}/course-instances`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      courseTemplateId: templateId,
      semesterId
    }),
    cache: "no-store"
  });

  const instanceBody = (await instanceResponse.json().catch(() => null)) as Record<string, unknown> | ErrorBody | null;
  if (!instanceResponse.ok) {
    return NextResponse.json(
      { error: extractMessage(instanceBody, "Failed to create course instance") },
      { status: instanceResponse.status || 500 }
    );
  }

  return NextResponse.json({
    message: "Course created successfully",
    courseInstance: instanceBody
  });
}

