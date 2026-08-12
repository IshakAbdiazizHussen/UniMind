import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ChapterStatus, Prisma, UserRole } from '@prisma/client';
import { AiService } from '../ai/ai.service';
import { RagAnswerRequestDto } from '../ai-contract';
import { AuthUser } from '../auth/types/auth-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { AskQuestionDto } from './dto/ask-question.dto';
import { RagAnswerDto } from './dto/rag-answer.dto';

type RetrievedChunk = {
  position: number;
  content: string;
  similarity: number;
};

@Injectable()
export class RagService {
  private readonly topK = Number(process.env.RAG_TOP_K ?? 5);
  private readonly maxSummaryTokens = Number(process.env.RAG_MAX_SUMMARY_TOKENS ?? 900);
  private readonly minSimilarity = Number(process.env.RAG_MIN_SIMILARITY ?? 0.35);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
  ) {}

  async askChapterQuestion(
    user: AuthUser,
    chapterId: string,
    dto: AskQuestionDto,
  ): Promise<RagAnswerDto> {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        status: true,
        courseInstance: {
          select: {
            teacherId: true,
            enrollments: {
              where: {
                studentId: user.sub,
              },
              select: {
                id: true,
              },
              take: 1,
            },
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
        summary: {
          select: {
            content: true,
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.status !== ChapterStatus.COMPLETED) {
      throw new ConflictException('RAG is only available for COMPLETED chapters');
    }

    if (user.role === UserRole.STUDENT) {
      if (!chapter.courseInstance.enrollments.length) {
        throw new ForbiddenException(
          'Students can only ask about chapters in their enrolled courses',
        );
      }
    } else {
      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException('Teachers can only ask about their own chapters');
      }
      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }
    }

    const questionEmbedding = await this.aiService.embedQuestion(dto.question.trim());
    const chunks = await this.findTopChunks(chapterId, questionEmbedding, this.topK);
    if (!chunks.length) {
      throw new ConflictException('Cannot answer question without chapter chunks');
    }

    if (chunks[0].similarity < this.minSimilarity) {
      return {
        chapterId,
        answer: "I don't know based on this chapter.",
        confidence: 'low',
        evidence: [],
      };
    }

    const summaryText = chapter.summary?.content ? this.toSummaryText(chapter.summary.content) : undefined;
    const cappedSummary = summaryText
      ? this.truncateByEstimatedTokens(summaryText, this.maxSummaryTokens)
      : undefined;
    const payload: RagAnswerRequestDto = {
      question: dto.question.trim(),
      summary: cappedSummary,
      chunks: chunks.map((chunk) => ({
        chunkPosition: chunk.position,
        content: chunk.content,
      })),
    };

    const answer = await this.aiService.ragAnswer(payload);
    return {
      chapterId,
      answer: answer.answer,
      confidence: answer.confidence,
      evidence: answer.evidence,
    };
  }

  async askSharedChapterQuestion(
    shareId: string,
    dto: AskQuestionDto,
  ): Promise<RagAnswerDto> {
    const share = await this.prisma.chapterShare.findUnique({
      where: { shareId },
      select: {
        isActive: true,
        chapter: {
          select: {
            id: true,
            status: true,
            summary: { select: { content: true } },
          },
        },
      },
    });

    if (!share || !share.isActive) {
      throw new NotFoundException('Shared chapter workspace not found');
    }

    const chapter = share.chapter;
    if (chapter.status !== ChapterStatus.COMPLETED) {
      throw new ConflictException('RAG is only available for COMPLETED chapters');
    }

    const questionEmbedding = await this.aiService.embedQuestion(dto.question.trim());
    const chunks = await this.findTopChunks(chapter.id, questionEmbedding, this.topK);
    if (!chunks.length) {
      throw new ConflictException('Cannot answer question without chapter chunks');
    }

    if (chunks[0].similarity < this.minSimilarity) {
      return {
        chapterId: chapter.id,
        answer: "I don't know based on this chapter.",
        confidence: 'low',
        evidence: [],
      };
    }

    const summaryText = chapter.summary?.content ? this.toSummaryText(chapter.summary.content) : undefined;
    const cappedSummary = summaryText
      ? this.truncateByEstimatedTokens(summaryText, this.maxSummaryTokens)
      : undefined;

    const answer = await this.aiService.ragAnswer({
      question: dto.question.trim(),
      summary: cappedSummary,
      chunks: chunks.map((chunk) => ({
        chunkPosition: chunk.position,
        content: chunk.content,
      })),
    });

    return {
      chapterId: chapter.id,
      answer: answer.answer,
      confidence: answer.confidence,
      evidence: answer.evidence,
    };
  }

  private async findTopChunks(
    chapterId: string,
    embedding: number[],
    topK: number,
  ): Promise<RetrievedChunk[]> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    const rows = await this.prisma.$queryRaw<RetrievedChunk[]>(Prisma.sql`
      SELECT
        "position",
        "content",
        (1 - ("embedding" <=> ${vectorLiteral}::vector))::double precision AS "similarity"
      FROM "DocumentChunk"
      WHERE "chapterId" = ${chapterId}::uuid
      ORDER BY "embedding" <=> ${vectorLiteral}::vector
      LIMIT ${topK}
    `);
    return rows;
  }

  private toSummaryText(content: string): string {
    try {
      const parsed = JSON.parse(content) as {
        overview?: string;
        important_points?: string[];
      };
      const overview = parsed.overview?.trim() ?? '';
      const points = Array.isArray(parsed.important_points)
        ? parsed.important_points.map((item) => item.trim()).filter(Boolean)
        : [];
      return [overview, ...points].filter(Boolean).join('\n');
    } catch {
      return content;
    }
  }

  private truncateByEstimatedTokens(text: string, maxTokens: number): string {
    if (!text.trim()) {
      return '';
    }

    const maxChars = Math.max(1, maxTokens) * 4;
    if (text.length <= maxChars) {
      return text;
    }

    const truncated = text.slice(0, maxChars);
    const lastWhitespace = truncated.lastIndexOf(' ');
    if (lastWhitespace <= 0) {
      return truncated.trim();
    }
    return truncated.slice(0, lastWhitespace).trim();
  }
}
