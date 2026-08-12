import logging

from fastapi import APIRouter, HTTPException

from config import get_settings
from schemas.process_request import ProcessChapterRequest
from schemas.process_response import ChunkEmbedding, ProcessChapterResponse
from schemas.mind_map_request import GenerateMindMapRequest
from schemas.mind_map_response import GenerateMindMapResponse
from schemas.quiz_request import GenerateQuizRequest
from schemas.quiz_response import GenerateQuizResponse
from schemas.rag_request import RAGAnswerRequest
from schemas.rag_response import RAGAnswerPayload
from schemas.summary_request import GenerateSummaryRequest
from schemas.summary_response import GenerateSummaryResponse
from schemas.video_topics_request import ExtractVideoTopicsRequest
from schemas.video_topics_response import ExtractVideoTopicsResponse
from services.chunking import chunk_text
from services.embeddings import encode_chunks
from services.mind_map import (
    MindMapProvider,
    build_mind_map_provider,
    generate_mind_map,
    is_quota_error as is_mind_map_quota_error,
    local_fallback_mind_map,
)
from services.quiz import (
    QuizProvider,
    build_quiz_provider,
    generate_quiz,
    is_quota_error as is_quiz_quota_error,
    local_fallback_quiz,
)
from services.rag import RAGProvider, build_rag_provider, generate_rag_answer
from services.summarization import (
    SummaryProvider,
    build_summary_provider,
    generate_summary,
    is_quota_error as is_summary_quota_error,
    local_fallback_summary,
)
from services.text_cleaning import clean_extracted_text
from services.video_topics import (
    VideoTopicProvider,
    build_video_topic_provider,
    extract_video_topics_result,
    is_quota_error as is_video_topic_quota_error,
    local_fallback_topics,
)


logger = logging.getLogger(__name__)
router = APIRouter()
settings = get_settings()
summary_provider: SummaryProvider | None = None
summary_provider_init_error: str | None = None
rag_provider: RAGProvider | None = None
rag_provider_init_error: str | None = None
quiz_provider: QuizProvider | None = None
quiz_provider_init_error: str | None = None
mind_map_provider: MindMapProvider | None = None
mind_map_provider_init_error: str | None = None
video_topic_provider: VideoTopicProvider | None = None
video_topic_provider_init_error: str | None = None


def _clean_or_fallback_text(raw_text: str) -> str:
    cleaned = clean_extracted_text(raw_text)
    if cleaned:
        return cleaned
    # Fallback path: keep original semantic content when cleaner removes all text.
    return " ".join(raw_text.split()).strip()


try:
    summary_provider = build_summary_provider(settings)
except Exception as exc:  # pragma: no cover - startup config branch
    summary_provider_init_error = str(exc)

try:
    rag_provider = build_rag_provider(settings)
except Exception as exc:  # pragma: no cover - startup config branch
    rag_provider_init_error = str(exc)

try:
    quiz_provider = build_quiz_provider(settings)
except Exception as exc:  # pragma: no cover - startup config branch
    quiz_provider_init_error = str(exc)

try:
    mind_map_provider = build_mind_map_provider(settings)
except Exception as exc:  # pragma: no cover - startup config branch
    mind_map_provider_init_error = str(exc)

try:
    video_topic_provider = build_video_topic_provider(settings)
except Exception as exc:  # pragma: no cover - startup config branch
    video_topic_provider_init_error = str(exc)


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/ai/process-chapter", response_model=ProcessChapterResponse)
def process_chapter(payload: ProcessChapterRequest) -> ProcessChapterResponse:
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text must not be empty")

    cleaned_text = _clean_or_fallback_text(payload.text)
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Text became empty after normalization")

    chunks = chunk_text(cleaned_text)
    if not chunks:
        raise HTTPException(status_code=400, detail="Unable to chunk empty text")

    try:
        embeddings = encode_chunks(chunks)
    except Exception as exc:
        logger.exception("Failed to generate embeddings")
        raise HTTPException(status_code=500, detail="Failed to generate embeddings") from exc

    chunk_items = [
        ChunkEmbedding(content=content, embedding=embedding)
        for content, embedding in zip(chunks, embeddings, strict=True)
    ]

    return ProcessChapterResponse(chapterId=payload.chapterId, chunks=chunk_items)


@router.post("/ai/generate-summary", response_model=GenerateSummaryResponse)
def generate_chapter_summary(payload: GenerateSummaryRequest) -> GenerateSummaryResponse:
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text must not be empty")

    cleaned_text = _clean_or_fallback_text(payload.text)
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Text became empty after normalization")

    if summary_provider is None:
        detail = summary_provider_init_error or "Summary provider is not configured"
        raise HTTPException(status_code=500, detail=detail)

    try:
        summary = generate_summary(
            cleaned_text,
            provider=summary_provider,
            fast_path_threshold=settings.summary_fast_path_threshold,
            map_chunk_tokens=settings.summary_map_chunk_tokens,
            max_chunks=settings.summary_max_chunks,
            reduce_batch_size=settings.summary_reduce_batch_size,
            timeout_sec=settings.summary_timeout_sec,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        if is_summary_quota_error(exc):
            if settings.allow_local_fallback_on_quota:
                logger.warning("Summary provider quota exceeded; using local fallback summary")
                fallback = local_fallback_summary(cleaned_text)
                return GenerateSummaryResponse(
                    chapterId=payload.chapterId,
                    summary=fallback,
                    modelUsed="local-fallback",
                    tokenUsage=0,
                    generationMs=0,
                )
            raise HTTPException(
                status_code=503,
                detail="Summary provider quota exceeded. Retry later or switch provider.",
            ) from exc
        logger.exception("Failed to generate summary")
        raise HTTPException(status_code=500, detail="Failed to generate summary") from exc

    return GenerateSummaryResponse(
        chapterId=payload.chapterId,
        summary=summary.summary,
        modelUsed=summary.model_used,
        tokenUsage=summary.token_usage,
        generationMs=summary.generation_ms,
    )


@router.post("/ai/generate-mind-map", response_model=GenerateMindMapResponse)
def generate_chapter_mind_map(payload: GenerateMindMapRequest) -> GenerateMindMapResponse:
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text must not be empty")

    cleaned_text = _clean_or_fallback_text(payload.text)
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Text became empty after normalization")

    if mind_map_provider is None:
        detail = mind_map_provider_init_error or "Mind map provider is not configured"
        raise HTTPException(status_code=500, detail=detail)

    try:
        result = generate_mind_map(
            cleaned_text,
            provider=mind_map_provider,
            fast_path_threshold=settings.summary_fast_path_threshold,
            map_chunk_tokens=settings.summary_map_chunk_tokens,
            max_chunks=settings.summary_max_chunks,
            reduce_batch_size=settings.summary_reduce_batch_size,
            timeout_sec=settings.summary_timeout_sec,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        if is_mind_map_quota_error(exc):
            if settings.allow_local_fallback_on_quota:
                logger.warning("Mind map provider quota exceeded; using local fallback mind map")
                fallback = local_fallback_mind_map(cleaned_text)
                return GenerateMindMapResponse(
                    chapterId=payload.chapterId,
                    mindMap=fallback,
                    modelUsed="local-fallback",
                    tokenUsage=0,
                    generationMs=0,
                )
            raise HTTPException(
                status_code=503,
                detail="Mind map provider quota exceeded. Retry later or switch provider.",
            ) from exc
        logger.exception("Failed to generate mind map")
        raise HTTPException(status_code=500, detail="Failed to generate mind map") from exc

    return GenerateMindMapResponse(
        chapterId=payload.chapterId,
        mindMap=result.mind_map,
        modelUsed=result.model_used,
        tokenUsage=result.token_usage,
        generationMs=result.generation_ms,
    )


@router.post("/ai/extract-video-topics", response_model=ExtractVideoTopicsResponse)
def extract_chapter_video_topics(payload: ExtractVideoTopicsRequest) -> ExtractVideoTopicsResponse:
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text must not be empty")

    cleaned_text = _clean_or_fallback_text(payload.text)
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Text became empty after normalization")

    if video_topic_provider is None:
        detail = video_topic_provider_init_error or "Video topic provider is not configured"
        raise HTTPException(status_code=500, detail=detail)

    try:
        topics, model_used, token_usage, generation_ms = extract_video_topics_result(
            cleaned_text,
            provider=video_topic_provider,
            timeout_sec=settings.summary_timeout_sec,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        if is_video_topic_quota_error(exc):
            if settings.allow_local_fallback_on_quota:
                logger.warning("Video topic provider quota exceeded; using local fallback topics")
                return ExtractVideoTopicsResponse(
                    chapterId=payload.chapterId,
                    topics=local_fallback_topics(cleaned_text),
                    modelUsed="local-fallback",
                    tokenUsage=0,
                    generationMs=0,
                )
            raise HTTPException(
                status_code=503,
                detail="Video topic provider quota exceeded. Retry later or switch provider.",
            ) from exc
        logger.exception("Failed to extract video topics")
        raise HTTPException(status_code=500, detail="Failed to extract video topics") from exc

    return ExtractVideoTopicsResponse(
        chapterId=payload.chapterId,
        topics=topics,
        modelUsed=model_used,
        tokenUsage=token_usage,
        generationMs=generation_ms,
    )


@router.post("/ai/rag-answer", response_model=RAGAnswerPayload)
def rag_answer(payload: RAGAnswerRequest) -> RAGAnswerPayload:
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question must not be empty")
    if not payload.chunks:
        raise HTTPException(status_code=400, detail="Chunks must not be empty")

    if rag_provider is None:
        detail = rag_provider_init_error or "RAG provider is not configured"
        raise HTTPException(status_code=500, detail=detail)

    try:
        answer = generate_rag_answer(
            provider=rag_provider,
            question=payload.question,
            summary=payload.summary,
            chunks=[(chunk.chunkPosition, chunk.content) for chunk in payload.chunks],
            timeout_sec=settings.rag_timeout_sec,
        )
    except Exception as exc:
        logger.exception("Failed to generate RAG answer")
        raise HTTPException(status_code=500, detail="Failed to generate RAG answer") from exc

    valid_positions = {chunk.chunkPosition for chunk in payload.chunks}
    
    # Filter out invalid evidence instead of failing the request
    valid_evidence = []
    has_invalid_evidence = False
    
    for item in answer.evidence:
        if item.chunkPosition in valid_positions:
            valid_evidence.append(item)
        else:
            has_invalid_evidence = True
            
    if has_invalid_evidence:
        logger.warning("Model returned invalid evidence position(s). Filtering them out.")
        
    answer.evidence = valid_evidence

    return answer


@router.post("/ai/generate-quiz", response_model=GenerateQuizResponse)
def generate_chapter_quiz(payload: GenerateQuizRequest) -> GenerateQuizResponse:
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text must not be empty")

    cleaned_text = _clean_or_fallback_text(payload.text)
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Text became empty after normalization")

    if quiz_provider is None:
        detail = quiz_provider_init_error or "Quiz provider is not configured"
        raise HTTPException(status_code=500, detail=detail)

    question_count = payload.questionCount or settings.quiz_question_count

    try:
        quiz = generate_quiz(
            cleaned_text,
            provider=quiz_provider,
            question_count=question_count,
            difficulty=payload.difficulty,
            max_source_tokens=settings.quiz_max_source_tokens,
            timeout_sec=settings.quiz_timeout_sec,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        if is_quiz_quota_error(exc):
            if settings.allow_local_fallback_on_quota:
                logger.warning("Quiz provider quota exceeded; using local fallback quiz")
                fallback = local_fallback_quiz(cleaned_text, question_count)
                return GenerateQuizResponse(
                    chapterId=payload.chapterId,
                    quiz=fallback,
                    modelUsed="local-fallback",
                    tokenUsage=0,
                    generationMs=0,
                )
            raise HTTPException(
                status_code=503,
                detail="Quiz provider quota exceeded. Retry later or switch provider.",
            ) from exc
        logger.exception("Failed to generate quiz")
        raise HTTPException(status_code=500, detail="Failed to generate quiz") from exc

    return GenerateQuizResponse(
        chapterId=payload.chapterId,
        quiz=quiz.quiz,
        modelUsed=quiz.model_used,
        tokenUsage=quiz.token_usage,
        generationMs=quiz.generation_ms,
    )
