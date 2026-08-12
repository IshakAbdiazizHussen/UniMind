type BackendErrorPayload = {
  message?: string | string[];
  error?: string;
  details?: unknown;
};

export function extractBackendError(payload: unknown, fallback: string): { error: string; details?: unknown } {
  const body = payload as BackendErrorPayload | null;

  if (!body) {
    return { error: fallback };
  }

  if (Array.isArray(body.message) && body.message.length > 0) {
    return { error: body.message.join(", "), details: body.details };
  }

  if (typeof body.message === "string" && body.message.trim()) {
    return { error: body.message, details: body.details };
  }

  if (typeof body.error === "string" && body.error.trim()) {
    return { error: body.error, details: body.details };
  }

  return { error: fallback };
}

