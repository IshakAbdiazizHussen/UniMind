# Nest <-> FastAPI Contract

## Endpoint: `POST /ai/process-chapter`

Request:

```json
{
  "chapterId": "uuid",
  "text": "extracted text"
}
```

Response:

```json
{
  "chunks": [
    {
      "content": "chunk text",
      "embedding": [0.12, -0.03]
    }
  ]
}
```

## Endpoint: `POST /ai/generate-summary`

Request:

```json
{
  "chapterId": "uuid",
  "text": "full text"
}
```

Response:

```json
{
  "summary": "string"
}
```

## Endpoint: `POST /ai/generate-quiz`

Request:

```json
{
  "chapterId": "uuid",
  "text": "full text"
}
```

Response:

```json
{
  "questions": [
    {
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "string"
    }
  ]
}
```
