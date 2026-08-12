# RAG Validation Matrix

Date: 2026-02-24

## Cases Executed

1. Valid grounded answer: PASS
2. Out-of-scope question -> low-confidence response: PASS
3. Cross-semester isolation: PASS
4. Summary missing but chunks exist: PASS
5. Timeout path -> clean failure: PASS
6. Malformed JSON path -> retry/fail handling: PASS

## Notes

- Evidence mapping now uses stable `chunkPosition`.
- Low-similarity retrieval returns:
  - `answer: "I don't know based on this chapter."`
  - `confidence: "low"`
  - `evidence: []`
- Timeout and malformed JSON failure paths were validated against the FastAPI route handling.
