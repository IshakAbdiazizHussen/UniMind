# UniMind

## AI Learning & Retrieval-Augmented Generation Platform

UniMind is an AI-powered learning platform that transforms university lecture materials into grounded, interactive study experiences.

The system combines document ingestion, token-aware chunking, embeddings, semantic retrieval, structured LLM generation, and backend APIs to support learning workflows such as question answering, summaries, quizzes, mind maps, and learning-resource recommendations.

---

## What UniMind Does

Students can upload lecture materials and use UniMind to:

- Ask grounded questions about course content
- Generate lecture summaries
- Generate quizzes from study material
- Build mind maps from lecture concepts
- Retrieve relevant source chunks using semantic search
- Receive learning-resource and video-topic recommendations
- Share generated learning material with student groups

The core goal is to turn static lecture documents into an interactive learning system while keeping generated answers grounded in retrieved academic content.

---

## AI / RAG Architecture

```text
Lecture Document
      ↓
Text Extraction & Cleaning
      ↓
Token-Aware Chunking
      ↓
OpenAI Embeddings
      ↓
Vector Storage / Retrieval
      ↓
Semantic Search
      ↓
Top-K Relevant Chunks
      ↓
Structured LLM Generation
      ↓
Grounded Answer + Confidence + Evidence
```

### Retrieval pipeline

- Documents are cleaned before indexing.
- Text is split using `tiktoken`-based token-aware chunking.
- Default chunk target: approximately **450 tokens**.
- Chunk bounds: approximately **400–500 tokens**.
- Chunk overlap: approximately **60 tokens**.
- Embeddings default to OpenAI `text-embedding-3-small`.
- Retrieval returns the most relevant chunks for downstream generation.

### Grounded RAG generation

The RAG layer is designed to answer from retrieved evidence rather than unrestricted model knowledge.

The model is instructed to:

- use only the provided retrieved evidence,
- avoid unsupported claims,
- explicitly state when evidence is insufficient.

Responses are validated against a structured schema containing:

- `answer`
- `confidence` (`low | medium | high`)
- `evidence` references to retrieved chunk positions

---

## Model Providers

UniMind supports configurable LLM providers for different AI workflows.

### RAG

- OpenAI
- Google Gemini

### Summarization / Quiz generation

Provider selection is configuration-driven and can use OpenAI or Gemini.

Default models can be overridden through environment variables.

Examples used by the current configuration include:

- `gpt-4o-mini`
- `gemini-1.5-flash`
- `text-embedding-3-small`

---

## AI Service Modules

The FastAPI service separates AI capabilities into dedicated modules:

```text
fastapi_service/
├── api/
├── schemas/
├── services/
│   ├── chunking.py
│   ├── embeddings.py
│   ├── rag.py
│   ├── summarization.py
│   ├── quiz.py
│   ├── mind_map.py
│   ├── text_cleaning.py
│   └── video_topics.py
├── config.py
└── main.py
```

This keeps retrieval, generation, preprocessing, and structured outputs separated rather than embedding all AI logic into one endpoint.

---

## System Architecture

UniMind is organized as a multi-service application:

```text
Frontend
   ↓
NestJS Backend
   ↓
FastAPI AI Service
   ↓
PostgreSQL / Vector Retrieval
   ↓
OpenAI / Gemini
```

### Main components

- **Frontend** — student learning interface
- **NestJS server** — application API, business logic, authentication, persistence, and orchestration
- **FastAPI AI service** — RAG, embeddings, summarization, quiz generation, mind maps, and AI workflows
- **PostgreSQL** — application data storage
- **Vector search** — semantic retrieval for RAG

---

## Technology Stack

### AI Engineering

- OpenAI API
- Google Gemini
- Retrieval-Augmented Generation (RAG)
- Embeddings
- Semantic retrieval
- Structured LLM outputs
- Pydantic validation
- Token-aware chunking with `tiktoken`

### Backend

- Python
- FastAPI
- TypeScript
- NestJS
- Prisma

### Data

- PostgreSQL
- Vector search / PGVector-based retrieval architecture

### Frontend

- Next.js
- React
- TypeScript

### Infrastructure

- Docker

---

## Reliability Decisions

Several implementation choices are aimed at making the AI layer more predictable:

- structured JSON-schema outputs for OpenAI RAG responses,
- Pydantic validation before accepting generated payloads,
- deterministic temperature settings for grounded generation,
- timeout configuration per AI provider,
- retry handling for invalid Gemini structured responses,
- explicit evidence references in RAG outputs,
- provider configuration through environment variables,
- separation between embedding, retrieval, and generation logic.

This is intentionally different from a simple "send document to an LLM" implementation.

---

## Repository Structure

```text
.
├── fastapi_service/   # AI microservice
├── server/            # NestJS application backend
├── frontend/          # Web frontend
├── docs/              # Project documentation
└── README.md
```

---

## Development Status

The core UniMind platform and AI workflows were developed as a three-person project for a university learning use case.

The system includes completed RAG, summarization, quiz, mind-map, and document-processing capabilities. Broader student rollout depends on institutional deployment and operating-budget decisions.

---

## Engineering Focus

UniMind demonstrates practical work in:

- Retrieval-Augmented Generation
- LLM application architecture
- Python AI microservices
- embeddings and semantic search
- structured AI responses
- provider abstraction
- document-processing pipelines
- backend/AI service integration

---

## Author

**Abdulsalam Hassan Shiikhow**  
AI Software Engineer / AI Product Engineer

- Portfolio: https://abdulsalamh.vercel.app/
- LinkedIn: https://www.linkedin.com/in/abdulsalamhassan11/
- GitHub: https://github.com/abdulsalamhassan
