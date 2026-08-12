from functools import lru_cache
import os

from dotenv import load_dotenv


load_dotenv()


class Settings:
    def __init__(self) -> None:
        self.app_name: str = os.getenv("APP_NAME", "UniMind AI Service")
        self.model_name: str = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")
        self.summary_provider: str = os.getenv("SUMMARY_PROVIDER", "openai").strip().lower()
        default_summary_model = "gemini-1.5-flash" if self.summary_provider == "gemini" else "gpt-4o-mini"
        self.summary_model_name: str = os.getenv("SUMMARY_MODEL_NAME", default_summary_model)
        self.summary_fast_path_threshold: int = int(os.getenv("SUMMARY_FAST_PATH_THRESHOLD", "4000"))
        self.summary_map_chunk_tokens: int = int(os.getenv("SUMMARY_MAP_CHUNK_TOKENS", "1800"))
        self.summary_max_chunks: int = int(os.getenv("SUMMARY_MAX_CHUNKS", "60"))
        self.summary_reduce_batch_size: int = max(2, int(os.getenv("SUMMARY_REDUCE_BATCH_SIZE", "10")))
        self.summary_openai_timeout_sec: float = float(os.getenv("SUMMARY_OPENAI_TIMEOUT_SEC", "45"))
        self.summary_gemini_timeout_sec: float = float(os.getenv("SUMMARY_GEMINI_TIMEOUT_SEC", "45"))
        self.summary_timeout_sec: float = (
            self.summary_gemini_timeout_sec
            if self.summary_provider == "gemini"
            else self.summary_openai_timeout_sec
        )
        self.rag_provider: str = os.getenv("RAG_PROVIDER", self.summary_provider).strip().lower()
        default_rag_model = "gemini-1.5-flash" if self.rag_provider == "gemini" else "gpt-4o-mini"
        self.rag_model_name: str = os.getenv("RAG_MODEL_NAME", default_rag_model)
        self.rag_top_k: int = max(1, int(os.getenv("RAG_TOP_K", "5")))
        self.rag_openai_timeout_sec: float = float(os.getenv("RAG_OPENAI_TIMEOUT_SEC", "45"))
        self.rag_gemini_timeout_sec: float = float(os.getenv("RAG_GEMINI_TIMEOUT_SEC", "45"))
        self.rag_timeout_sec: float = (
            self.rag_gemini_timeout_sec if self.rag_provider == "gemini" else self.rag_openai_timeout_sec
        )
        self.quiz_provider: str = os.getenv("QUIZ_PROVIDER", self.summary_provider).strip().lower()
        default_quiz_model = self.summary_model_name
        self.quiz_model_name: str = os.getenv("QUIZ_MODEL_NAME", default_quiz_model)
        self.quiz_question_count: int = max(1, int(os.getenv("QUIZ_QUESTION_COUNT", "8")))
        self.quiz_max_source_tokens: int = max(500, int(os.getenv("QUIZ_MAX_SOURCE_TOKENS", "12000")))
        self.quiz_openai_timeout_sec: float = float(os.getenv("QUIZ_OPENAI_TIMEOUT_SEC", "45"))
        self.quiz_gemini_timeout_sec: float = float(os.getenv("QUIZ_GEMINI_TIMEOUT_SEC", "45"))
        self.quiz_timeout_sec: float = (
            self.quiz_gemini_timeout_sec if self.quiz_provider == "gemini" else self.quiz_openai_timeout_sec
        )
        self.allow_local_fallback_on_quota: bool = os.getenv("ALLOW_LOCAL_FALLBACK_ON_QUOTA", "false").lower() == "true"
        self.openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
        self.gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
        self.cors_origins: list[str] = [
            origin.strip()
            for origin in os.getenv(
                "CORS_ORIGINS",
                "http://localhost:3000,http://localhost:5173",
            ).split(",")
            if origin.strip()
        ]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
