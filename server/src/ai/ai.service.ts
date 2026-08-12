import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  AI_CONTRACT_ENDPOINTS,
  ExtractVideoTopicsRequestDto,
  ExtractVideoTopicsResponseDto,
  GenerateMindMapRequestDto,
  GenerateMindMapResponseDto,
  GenerateQuizRequestDto,
  GenerateQuizResponseDto,
  RagAnswerRequestDto,
  RagAnswerResponseDto,
  GenerateSummaryRequestDto,
  GenerateSummaryResponseDto,
  ProcessChapterRequestDto,
  ProcessChapterResponseDto,
} from '../ai-contract';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL ?? 'http://localhost:8000';
  private readonly aiInternalKey = process.env.AI_INTERNAL_KEY ?? '';
  private readonly processTimeoutMs = Number(process.env.AI_TIMEOUT_MS ?? 15000);
  private readonly summaryTimeoutMs = Number(process.env.AI_SUMMARY_TIMEOUT_MS ?? 45000);
  private readonly mindMapTimeoutMs = Number(process.env.AI_MIND_MAP_TIMEOUT_MS ?? 45000);
  private readonly videoTopicsTimeoutMs = Number(
    process.env.AI_VIDEO_TOPICS_TIMEOUT_MS ?? 45000,
  );
  private readonly quizTimeoutMs = Number(process.env.AI_QUIZ_TIMEOUT_MS ?? 45000);
  private readonly ragTimeoutMs = Number(process.env.AI_RAG_TIMEOUT_MS ?? 45000);

  async processChapter(
    chapterId: string,
    text: string,
  ): Promise<ProcessChapterResponseDto> {
    const payload: ProcessChapterRequestDto = { chapterId, text };
    const endpoint = new URL(AI_CONTRACT_ENDPOINTS.processChapter, this.aiServiceUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.processTimeoutMs);

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.aiInternalKey ? { 'x-internal-key': this.aiInternalKey } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await this.readErrorBody(response);
        if (response.status === 503) {
          throw new ServiceUnavailableException(
            `AI provider unavailable (${response.status}): ${error}`,
          );
        }
        throw new BadGatewayException(
          `AI service request failed (${response.status}): ${error}`,
        );
      }

      const result: unknown = await response.json();
      if (!this.isValidProcessChapterResponse(result)) {
        throw new BadGatewayException('AI service returned invalid response format');
      }

      return result;
    } catch (error) {
      if (
        error instanceof BadGatewayException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new GatewayTimeoutException('AI service request timed out');
      }

      this.logger.error(
        `AI processChapter unreachable at ${endpoint.toString()}: ${this.describeError(error)}`,
      );
      throw new BadGatewayException('AI service is unavailable');
    } finally {
      clearTimeout(timeout);
    }
  }

  async generateSummary(
    chapterId: string,
    text: string,
  ): Promise<GenerateSummaryResponseDto> {
    const payload: GenerateSummaryRequestDto = { chapterId, text };
    const endpoint = new URL(AI_CONTRACT_ENDPOINTS.generateSummary, this.aiServiceUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.summaryTimeoutMs);

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.aiInternalKey ? { 'x-internal-key': this.aiInternalKey } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await this.readErrorBody(response);
        if (response.status === 503) {
          throw new ServiceUnavailableException(
            `AI provider unavailable (${response.status}): ${error}`,
          );
        }
        throw new BadGatewayException(
          `AI service request failed (${response.status}): ${error}`,
        );
      }

      const result: unknown = await response.json();
      if (!this.isValidGenerateSummaryResponse(result)) {
        throw new BadGatewayException('AI service returned invalid summary format');
      }

      return result;
    } catch (error) {
      if (
        error instanceof BadGatewayException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new GatewayTimeoutException('AI service request timed out');
      }

      this.logger.error(
        `AI generateSummary unreachable at ${endpoint.toString()}: ${this.describeError(error)}`,
      );
      throw new BadGatewayException('AI service is unavailable');
    } finally {
      clearTimeout(timeout);
    }
  }

  async generateMindMap(
    chapterId: string,
    text: string,
  ): Promise<GenerateMindMapResponseDto> {
    const payload: GenerateMindMapRequestDto = { chapterId, text };
    const endpoint = new URL(AI_CONTRACT_ENDPOINTS.generateMindMap, this.aiServiceUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.mindMapTimeoutMs);

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.aiInternalKey ? { 'x-internal-key': this.aiInternalKey } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await this.readErrorBody(response);
        if (response.status === 503) {
          throw new ServiceUnavailableException(
            `AI provider unavailable (${response.status}): ${error}`,
          );
        }
        throw new BadGatewayException(
          `AI service request failed (${response.status}): ${error}`,
        );
      }

      const result: unknown = await response.json();
      if (!this.isValidGenerateMindMapResponse(result)) {
        throw new BadGatewayException('AI service returned invalid mind map format');
      }

      return result;
    } catch (error) {
      if (
        error instanceof BadGatewayException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new GatewayTimeoutException('AI service request timed out');
      }

      this.logger.error(
        `AI generateMindMap unreachable at ${endpoint.toString()}: ${this.describeError(error)}`,
      );
      throw new BadGatewayException('AI service is unavailable');
    } finally {
      clearTimeout(timeout);
    }
  }

  async extractVideoTopics(
    chapterId: string,
    text: string,
  ): Promise<ExtractVideoTopicsResponseDto> {
    const payload: ExtractVideoTopicsRequestDto = { chapterId, text };
    const endpoint = new URL(AI_CONTRACT_ENDPOINTS.extractVideoTopics, this.aiServiceUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.videoTopicsTimeoutMs);

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.aiInternalKey ? { 'x-internal-key': this.aiInternalKey } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await this.readErrorBody(response);
        if (response.status === 503) {
          throw new ServiceUnavailableException(
            `AI provider unavailable (${response.status}): ${error}`,
          );
        }
        throw new BadGatewayException(
          `AI service request failed (${response.status}): ${error}`,
        );
      }

      const result: unknown = await response.json();
      if (!this.isValidExtractVideoTopicsResponse(result)) {
        throw new BadGatewayException('AI service returned invalid video topic format');
      }

      return result;
    } catch (error) {
      if (
        error instanceof BadGatewayException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new GatewayTimeoutException('AI service request timed out');
      }

      this.logger.error(
        `AI extractVideoTopics unreachable at ${endpoint.toString()}: ${this.describeError(error)}`,
      );
      throw new BadGatewayException('AI service is unavailable');
    } finally {
      clearTimeout(timeout);
    }
  }

  async ragAnswer(payload: RagAnswerRequestDto): Promise<RagAnswerResponseDto> {
    const endpoint = new URL(AI_CONTRACT_ENDPOINTS.ragAnswer, this.aiServiceUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.ragTimeoutMs);

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.aiInternalKey ? { 'x-internal-key': this.aiInternalKey } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await this.readErrorBody(response);
        if (response.status === 503) {
          throw new ServiceUnavailableException(
            `AI provider unavailable (${response.status}): ${error}`,
          );
        }
        throw new BadGatewayException(
          `AI service request failed (${response.status}): ${error}`,
        );
      }

      const result: unknown = await response.json();
      if (!this.isValidRagAnswerResponse(result)) {
        throw new BadGatewayException('AI service returned invalid RAG answer format');
      }

      return result;
    } catch (error) {
      if (
        error instanceof BadGatewayException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new GatewayTimeoutException('AI service request timed out');
      }

      this.logger.error(
        `AI ragAnswer unreachable at ${endpoint.toString()}: ${this.describeError(error)}`,
      );
      throw new BadGatewayException('AI service is unavailable');
    } finally {
      clearTimeout(timeout);
    }
  }

  async generateQuiz(
    chapterId: string,
    text: string,
    options?: {
      questionCount?: number;
      difficulty?: 'easy' | 'medium' | 'hard';
    },
  ): Promise<GenerateQuizResponseDto> {
    const payload: GenerateQuizRequestDto = {
      chapterId,
      text,
      questionCount: options?.questionCount,
      difficulty: options?.difficulty,
    };
    const endpoint = new URL(AI_CONTRACT_ENDPOINTS.generateQuiz, this.aiServiceUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.quizTimeoutMs);

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.aiInternalKey ? { 'x-internal-key': this.aiInternalKey } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await this.readErrorBody(response);
        if (response.status === 503) {
          throw new ServiceUnavailableException(
            `AI provider unavailable (${response.status}): ${error}`,
          );
        }
        throw new BadGatewayException(
          `AI service request failed (${response.status}): ${error}`,
        );
      }

      const result: unknown = await response.json();
      if (!this.isValidGenerateQuizResponse(result)) {
        throw new BadGatewayException('AI service returned invalid quiz format');
      }

      return result;
    } catch (error) {
      if (
        error instanceof BadGatewayException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new GatewayTimeoutException('AI service request timed out');
      }

      this.logger.error(
        `AI generateQuiz unreachable at ${endpoint.toString()}: ${this.describeError(error)}`,
      );
      throw new BadGatewayException('AI service is unavailable');
    } finally {
      clearTimeout(timeout);
    }
  }

  async embedQuestion(question: string): Promise<number[]> {
    const syntheticChapterId = '00000000-0000-0000-0000-000000000000';
    const processed = await this.processChapter(syntheticChapterId, question);
    if (!processed.chunks.length) {
      throw new BadGatewayException('AI service returned no embedding chunks for question');
    }
    return processed.chunks[0].embedding;
  }

  private async readErrorBody(response: Response): Promise<string> {
    try {
      const body = (await response.json()) as { error?: string; detail?: string };
      return body.error ?? body.detail ?? 'Unknown AI service error';
    } catch {
      return 'Unknown AI service error';
    }
  }

  private isValidProcessChapterResponse(
    value: unknown,
  ): value is ProcessChapterResponseDto {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const data = value as Record<string, unknown>;
    if (!Array.isArray(data.chunks)) {
      return false;
    }

    return data.chunks.every((chunk) => {
      if (!chunk || typeof chunk !== 'object') {
        return false;
      }
      const item = chunk as Record<string, unknown>;
      return (
        typeof item.content === 'string' &&
        Array.isArray(item.embedding) &&
        item.embedding.every((numberValue) => typeof numberValue === 'number')
      );
    });
  }

  private isValidGenerateSummaryResponse(
    value: unknown,
  ): value is GenerateSummaryResponseDto {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const data = value as Record<string, unknown>;
    if (!data.summary || typeof data.summary !== 'object') {
      return false;
    }

    const summary = data.summary as Record<string, unknown>;
    const keyConcepts = summary.key_concepts;
    const importantPoints = summary.important_points;
    const definitions = summary.definitions;

    return (
      typeof data.chapterId === 'string' &&
      typeof summary.overview === 'string' &&
      typeof data.modelUsed === 'string' &&
      typeof data.tokenUsage === 'number' &&
      typeof data.generationMs === 'number' &&
      Array.isArray(keyConcepts) &&
      keyConcepts.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof (item as Record<string, unknown>).term === 'string' &&
          typeof (item as Record<string, unknown>).explanation === 'string',
      ) &&
      Array.isArray(importantPoints) &&
      importantPoints.every((item) => typeof item === 'string') &&
      Array.isArray(definitions) &&
      definitions.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof (item as Record<string, unknown>).term === 'string' &&
          typeof (item as Record<string, unknown>).definition === 'string',
      )
    );
  }

  private isValidGenerateMindMapResponse(
    value: unknown,
  ): value is GenerateMindMapResponseDto {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const data = value as Record<string, unknown>;
    if (!data.mindMap || typeof data.mindMap !== 'object') {
      return false;
    }

    const mindMap = data.mindMap as Record<string, unknown>;
    if (!Array.isArray(mindMap.nodes) || !Array.isArray(mindMap.edges)) {
      return false;
    }

    return (
      typeof data.chapterId === 'string' &&
      typeof data.modelUsed === 'string' &&
      typeof data.tokenUsage === 'number' &&
      typeof data.generationMs === 'number' &&
      mindMap.nodes.every((node) => {
        if (!node || typeof node !== 'object') {
          return false;
        }
        const item = node as Record<string, unknown>;
        return (
          typeof item.id === 'string' &&
          typeof item.label === 'string' &&
          (item.type === 'core' || item.type === 'subconcept' || item.type === 'example') &&
          typeof item.description === 'string'
        );
      }) &&
      mindMap.edges.every((edge) => {
        if (!edge || typeof edge !== 'object') {
          return false;
        }
        const item = edge as Record<string, unknown>;
        return (
          typeof item.from === 'string' &&
          typeof item.to === 'string' &&
          (item.relation === 'defines' ||
            item.relation === 'requires' ||
            item.relation === 'part_of' ||
            item.relation === 'leads_to' ||
            item.relation === 'example_of')
        );
      })
    );
  }

  private isValidExtractVideoTopicsResponse(
    value: unknown,
  ): value is ExtractVideoTopicsResponseDto {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const data = value as Record<string, unknown>;
    return (
      typeof data.chapterId === 'string' &&
      Array.isArray(data.topics) &&
      data.topics.length > 0 &&
      data.topics.every((item) => typeof item === 'string') &&
      typeof data.modelUsed === 'string' &&
      typeof data.tokenUsage === 'number' &&
      typeof data.generationMs === 'number'
    );
  }

  private isValidRagAnswerResponse(
    value: unknown,
  ): value is RagAnswerResponseDto {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const data = value as Record<string, unknown>;
    return (
      typeof data.answer === 'string' &&
      (data.confidence === 'low' || data.confidence === 'medium' || data.confidence === 'high') &&
      Array.isArray(data.evidence) &&
      data.evidence.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          Number.isInteger((item as Record<string, unknown>).chunkPosition) &&
          ((item as Record<string, unknown>).chunkPosition as number) >= 0,
      )
    );
  }

  private isValidGenerateQuizResponse(
    value: unknown,
  ): value is GenerateQuizResponseDto {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const data = value as Record<string, unknown>;
    if (!data.quiz || typeof data.quiz !== 'object') {
      return false;
    }

    const quiz = data.quiz as Record<string, unknown>;
    if (!Array.isArray(quiz.questions)) {
      return false;
    }

    return (
      typeof data.chapterId === 'string' &&
      typeof data.modelUsed === 'string' &&
      typeof data.tokenUsage === 'number' &&
      typeof data.generationMs === 'number' &&
      typeof quiz.title === 'string' &&
      quiz.questions.every((item) => {
        if (!item || typeof item !== 'object') {
          return false;
        }
        const question = item as Record<string, unknown>;
        return (
          typeof question.id === 'string' &&
          question.type === 'mcq' &&
          typeof question.question === 'string' &&
          Array.isArray(question.options) &&
          question.options.length === 4 &&
          question.options.every((option) => typeof option === 'string') &&
          Number.isInteger(question.correctIndex) &&
          (question.correctIndex as number) >= 0 &&
          (question.correctIndex as number) <= 3 &&
          typeof question.explanation === 'string'
        );
      })
    );
  }

  private describeError(error: unknown): string {
    if (error instanceof Error) {
      const code = (error as Error & { code?: string }).code;
      return code ? `${error.message} (code=${code})` : error.message;
    }
    return 'Unknown error';
  }
}
