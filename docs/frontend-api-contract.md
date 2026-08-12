# Frontend API Contract (Summary + RAG)

Date: 2026-02-24

## Base

- Base URL (local): `http://127.0.0.1:3000`
- Auth: `Authorization: Bearer <accessToken>`
- Content-Type: `application/json` unless uploading files

## 1) Generate Summary

### Request

- Method: `POST`
- Path: `/chapters/:id/generate-summary`
- Query (optional): `force=true|false` (default `false`)
- Auth: Teacher only

Example:

```http
POST /chapters/{chapterId}/generate-summary?force=false
Authorization: Bearer <token>
```

### Success Response (`200`)

```json
{
  "chapterId": "uuid",
  "summary": {
    "overview": "string",
    "key_concepts": [
      { "term": "string", "explanation": "string" }
    ],
    "important_points": ["string"],
    "definitions": [
      { "term": "string", "definition": "string" }
    ]
  },
  "metadata": {
    "modelUsed": "string|null",
    "tokenUsage": 123,
    "generationMs": 1500
  },
  "regeneratedAt": "ISO datetime"
}
```

### Expected Errors

- `400`: invalid chapter id
- `403`: teacher does not own chapter / faculty mismatch
- `404`: chapter not found (if returned by controller path validation flow)
- `409`: chapter not `COMPLETED`, missing chunks, already exists without `force=true`
- `500|502|504`: AI service/provider failure/timeout

## 2) Read Summary

### Request

- Method: `GET`
- Path: `/chapters/:id/summary`
- Auth:
  - Student: same semester only
  - Teacher: own chapter only

Example:

```http
GET /chapters/{chapterId}/summary
Authorization: Bearer <token>
```

### Success Response (`200`)

```json
{
  "chapterId": "uuid",
  "summary": {
    "overview": "string",
    "key_concepts": [
      { "term": "string", "explanation": "string" }
    ],
    "important_points": ["string"],
    "definitions": [
      { "term": "string", "definition": "string" }
    ]
  },
  "metadata": {
    "modelUsed": "string|null",
    "tokenUsage": 123,
    "generationMs": 1500
  },
  "updatedAt": "ISO datetime"
}
```

### Expected Errors

- `403`: cross-tenant access
- `404`: summary not found
- `400`: invalid chapter id

## 3) Ask Chapter Question (RAG)

### Request

- Method: `POST`
- Path: `/chapters/:id/ask`
- Auth:
  - Student: same semester only
  - Teacher: own chapter only

Body:

```json
{
  "question": "What are the key ideas in this chapter?"
}
```

### Success Response (`200`)

```json
{
  "chapterId": "uuid",
  "answer": "string",
  "confidence": "low|medium|high",
  "evidence": [
    { "chunkPosition": 12 }
  ]
}
```

Low-evidence safe response (still `200`):

```json
{
  "chapterId": "uuid",
  "answer": "I don't know based on this chapter.",
  "confidence": "low",
  "evidence": []
}
```

### Expected Errors

- `400`: invalid chapter id or invalid body
- `403`: cross-tenant access
- `409`: chapter not `COMPLETED` or no chunks
- `500|502|504`: AI/provider/downstream timeout

## Frontend Handling Rules

1. Treat `confidence === "low"` + empty evidence as valid answer state, not failure.
2. Show evidence chips from `chunkPosition` values when available.
3. For `409` on summary generation:
   - If message says summary exists, offer "Regenerate" (`force=true`).
4. Retry UX:
   - For `500|502|504`, show retry action.
   - Do not auto-retry repeatedly on frontend.
5. Keep per-request timeout in UI (e.g., 50-60s) to match backend limits.

## Stable Field Names (Do Not Rename in FE)

- Summary payload: `overview`, `key_concepts`, `important_points`, `definitions`
- RAG payload: `answer`, `confidence`, `evidence[].chunkPosition`

