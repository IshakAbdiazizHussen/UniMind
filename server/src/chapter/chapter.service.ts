import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomBytes, randomUUID } from 'crypto';
import { existsSync } from 'fs';
import { ChapterStatus, Prisma, UserRole } from '@prisma/client';
import { basename, join } from 'path';
import { AiService } from '../ai/ai.service';
import { AuthUser } from '../auth/types/auth-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { YoutubeService } from '../youtube/youtube.service';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { GenerateQuizOptionsDto } from './dto/generate-quiz-options.dto';
import { QueryChapterDto } from './dto/query-chapter.dto';
import { UpdateChapterStatusDto } from './dto/update-chapter-status.dto';
import { UpdateChapterTitleDto } from './dto/update-chapter-title.dto';
import { extractTextFromPdf } from './utils/pdf-extractor.util';

@Injectable()
export class ChapterService {
  private readonly logger = new Logger(ChapterService.name);
  private readonly summaryGenerationLocks = new Set<string>();
  private readonly mindMapGenerationLocks = new Set<string>();
  private readonly videoGenerationLocks = new Set<string>();
  private readonly quizGenerationLocks = new Set<string>();
  private readonly packageGenerationProgress = new Map<
    string,
    {
      state: 'idle' | 'running' | 'completed' | 'failed';
      steps: Record<'summary' | 'quiz' | 'mindMap' | 'videos', 'pending' | 'running' | 'ready' | 'failed' | 'skipped'>;
      error?: string;
      startedAt?: Date;
      updatedAt: Date;
    }
  >();
  private readonly enableBackgroundAiProcessing =
    process.env.ENABLE_CHAPTER_BACKGROUND_AI !== 'false' && process.env.NODE_ENV !== 'test';

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly youtubeService: YoutubeService,
  ) {}

  async create(user: AuthUser, dto: CreateChapterDto, filePath: string) {
    const courseInstance = await this.prisma.courseInstance.findUnique({
      where: { id: dto.courseInstanceId },
      select: {
        id: true,
        teacherId: true,
        semester: {
          select: {
            id: true,
            facultyId: true,
          },
        },
        courseTemplate: {
          select: {
            facultyId: true,
          },
        },
      },
    });

    if (!courseInstance) {
      throw new BadRequestException('Invalid courseInstanceId');
    }

    if (courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException(
        'Teacher can only upload chapters for their own course instances',
      );
    }

    if (courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Course instance semester faculty mismatch');
    }

    if (courseInstance.courseTemplate.facultyId !== user.facultyId) {
      throw new ForbiddenException('Course instance template faculty mismatch');
    }

    const chapter = await this.prisma.chapter.create({
      data: {
        title: dto.title.trim(),
        courseInstanceId: dto.courseInstanceId,
        filePath: filePath.replace(/\\/g, '/'),
        status: ChapterStatus.PROCESSING,
      },
      include: {
        courseInstance: {
          include: {
            semester: true,
            courseTemplate: true,
          },
        },
      },
    });

    if (this.enableBackgroundAiProcessing) {
      void this.processChapterInBackground(chapter.id, chapter.filePath);
    }

    return chapter;
  }

  async findAll(user: AuthUser, query: QueryChapterDto) {
    if (user.role === UserRole.STUDENT) {
      if (query.courseInstanceId) {
        const courseInstance = await this.prisma.courseInstance.findUnique({
          where: { id: query.courseInstanceId },
          select: {
            id: true,
            enrollments: {
              where: {
                studentId: user.sub,
              },
              select: {
                id: true,
              },
              take: 1,
            },
          },
        });

        if (!courseInstance) {
          throw new BadRequestException('Invalid courseInstanceId');
        }

        if (!courseInstance.enrollments.length) {
          throw new ForbiddenException(
            'Students can only access chapters in their enrolled courses',
          );
        }
      }

      return this.prisma.chapter.findMany({
        where: {
          ...(query.courseInstanceId
            ? { courseInstanceId: query.courseInstanceId }
            : {}),
          courseInstance: {
            enrollments: {
              some: {
                studentId: user.sub,
              },
            },
          },
        },
        include: {
          courseInstance: {
            include: {
              semester: true,
              courseTemplate: true,
            },
          },
          summary: { select: { id: true } },
          quiz: { select: { id: true } },
          mindMap: { select: { id: true } },
          videoRecommendations: { select: { id: true } },
          shares: {
            where: { isActive: true },
            select: { shareId: true },
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (query.courseInstanceId) {
      const courseInstance = await this.prisma.courseInstance.findUnique({
        where: { id: query.courseInstanceId },
        select: {
          id: true,
          teacherId: true,
          semester: { select: { facultyId: true } },
        },
      });

      if (!courseInstance) {
        throw new BadRequestException('Invalid courseInstanceId');
      }

      if (courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only access chapters in their own course instances',
        );
      }

      if (courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Course instance faculty mismatch');
      }
    }

    return this.prisma.chapter.findMany({
      where: {
        ...(query.courseInstanceId ? { courseInstanceId: query.courseInstanceId } : {}),
        courseInstance: {
          teacherId: user.sub,
          semester: { facultyId: user.facultyId },
        },
      },
      include: {
        courseInstance: {
          include: {
            semester: true,
            courseTemplate: true,
          },
        },
        summary: { select: { id: true } },
        quiz: { select: { id: true } },
        mindMap: { select: { id: true } },
        videoRecommendations: { select: { id: true } },
        shares: {
          where: { isActive: true },
          select: { shareId: true },
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(chapterId: string, dto: UpdateChapterStatusDto) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, status: true },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.status !== ChapterStatus.PROCESSING) {
      throw new ConflictException('Only PROCESSING chapters can be updated');
    }

    return this.prisma.chapter.update({
      where: { id: chapterId },
      data: { status: dto.status },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });
  }

  async updateChapterTitle(user: AuthUser, chapterId: string, dto: UpdateChapterTitleDto) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        status: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException('Teachers can only update chapters in their own courses');
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }

    const updated = await this.prisma.chapter.update({
      where: { id: chapterId },
      data: { title: dto.title.trim() },
      select: {
        id: true,
        title: true,
        status: true,
        updatedAt: true,
      },
    });

    return updated;
  }

  async generateLearningPackage(user: AuthUser, chapterId: string, force = false) {
    await this.validateTeacherChapterAccess(user, chapterId);

    const existing = await this.getArtifactPresence(chapterId);
    const steps = {
      summary: existing.summary && !force ? 'ready' : 'pending',
      quiz: existing.quiz && !force ? 'ready' : 'pending',
      mindMap: existing.mindMap && !force ? 'ready' : 'pending',
      videos: existing.videos && !force ? 'ready' : 'pending',
    } as const;

    const current = this.packageGenerationProgress.get(chapterId);
    if (current?.state === 'running') {
      return this.getLearningPackageProgress(user, chapterId);
    }

    this.packageGenerationProgress.set(chapterId, {
      state: 'running',
      steps,
      startedAt: new Date(),
      updatedAt: new Date(),
    });

    void this.runLearningPackageGeneration(user, chapterId, force);

    return this.getLearningPackageProgress(user, chapterId);
  }

  async getLearningPackageProgress(user: AuthUser, chapterId: string) {
    await this.validateTeacherChapterAccess(user, chapterId);
    const existing = await this.getArtifactPresence(chapterId);
    const current = this.packageGenerationProgress.get(chapterId);

    const fallback = {
      state:
        existing.summary && existing.quiz && existing.mindMap && existing.videos
          ? 'completed'
          : 'idle',
      steps: {
        summary: existing.summary ? 'ready' : 'pending',
        quiz: existing.quiz ? 'ready' : 'pending',
        mindMap: existing.mindMap ? 'ready' : 'pending',
        videos: existing.videos ? 'ready' : 'pending',
      },
      updatedAt: new Date(),
    } as const;

    const progress = current ?? fallback;
    return {
      chapterId,
      state: progress.state,
      steps: progress.steps,
      error: 'error' in progress ? progress.error : undefined,
      startedAt: 'startedAt' in progress ? progress.startedAt : undefined,
      updatedAt: progress.updatedAt,
    };
  }

  async createOrUpdateShare(
    user: AuthUser,
    chapterId: string,
    whatsappGroupInviteUrl?: string,
  ) {
    await this.validateTeacherChapterAccess(user, chapterId);
    const artifacts = await this.getArtifactPresence(chapterId);
    if (!artifacts.summary || !artifacts.quiz || !artifacts.mindMap || !artifacts.videos) {
      throw new ConflictException('Generate the complete learning package before sharing');
    }

    const existing = await this.prisma.chapterShare.findFirst({
      where: { chapterId, createdBy: user.sub },
      orderBy: { createdAt: 'desc' },
      select: { id: true, shareId: true },
    });

    const trimmedInvite = whatsappGroupInviteUrl?.trim() || null;
    const share = existing
      ? await this.prisma.chapterShare.update({
          where: { id: existing.id },
          data: {
            isActive: true,
            whatsappGroupInviteUrl: trimmedInvite,
          },
          select: { shareId: true, createdAt: true, isActive: true },
        })
      : await this.prisma.chapterShare.create({
          data: {
            chapterId,
            shareId: await this.createUniqueShareId(),
            createdBy: user.sub,
            whatsappGroupInviteUrl: trimmedInvite,
          },
          select: { shareId: true, createdAt: true, isActive: true },
        });

    await this.prisma.chapter.update({
      where: { id: chapterId },
      data: { isPublished: true },
    });

    return {
      chapterId,
      shareId: share.shareId,
      isActive: share.isActive,
      createdAt: share.createdAt,
    };
  }

  async revokeShare(user: AuthUser, chapterId: string) {
    await this.validateTeacherChapterAccess(user, chapterId);
    await this.prisma.chapterShare.updateMany({
      where: { chapterId, createdBy: user.sub },
      data: { isActive: false },
    });
    await this.prisma.chapter.update({
      where: { id: chapterId },
      data: { isPublished: false },
    });
    return { chapterId, isActive: false };
  }

  async getShareWorkspace(shareId: string) {
    const share = await this.prisma.chapterShare.findUnique({
      where: { shareId },
      select: {
        shareId: true,
        isActive: true,
        chapter: {
          select: {
            id: true,
            title: true,
            status: true,
            filePath: true,
            summary: { select: { content: true, updatedAt: true } },
            mindMap: { select: { content: true, updatedAt: true } },
            quiz: { select: { content: true, updatedAt: true } },
            videoRecommendations: {
              select: { provider: true, content: true, updatedAt: true },
            },
            courseInstance: {
              select: {
                courseTemplate: { select: { name: true } },
                semester: { select: { name: true } },
                teacher: { select: { fullName: true } },
              },
            },
          },
        },
      },
    });

    if (!share || !share.isActive) {
      throw new NotFoundException('Shared chapter workspace not found');
    }

    const chapter = share.chapter;
    if (!chapter || chapter.status !== ChapterStatus.COMPLETED) {
      throw new NotFoundException('Shared chapter workspace is not ready');
    }

    return {
      shareId: share.shareId,
      chapter: {
        id: chapter.id,
        title: chapter.title,
        courseName: chapter.courseInstance.courseTemplate.name,
        semesterName: chapter.courseInstance.semester.name,
        teacherName: chapter.courseInstance.teacher.fullName,
        pdf: {
          filename: basename(chapter.filePath),
          downloadPath: `/share/chapter/${share.shareId}/pdf`,
        },
      },
      resources: {
        summary: chapter.summary
          ? {
              summary: this.parseSummaryContent(chapter.summary.content),
              updatedAt: chapter.summary.updatedAt,
            }
          : null,
        quiz: chapter.quiz
          ? {
              quiz: this.parseQuizContent(chapter.quiz.content),
              updatedAt: chapter.quiz.updatedAt,
            }
          : null,
        mindMap: chapter.mindMap
          ? {
              mindMap: this.parseMindMapContent(chapter.mindMap.content),
              updatedAt: chapter.mindMap.updatedAt,
            }
          : null,
        videos: chapter.videoRecommendations
          ? {
              provider: chapter.videoRecommendations.provider,
              recommendations: this.parseVideoRecommendationContent(
                chapter.videoRecommendations.content,
              ),
              updatedAt: chapter.videoRecommendations.updatedAt,
            }
          : null,
      },
    };
  }

  async getSharedPdf(shareId: string) {
    const share = await this.prisma.chapterShare.findUnique({
      where: { shareId },
      select: {
        isActive: true,
        chapter: {
          select: {
            title: true,
            filePath: true,
            status: true,
          },
        },
      },
    });

    if (!share || !share.isActive || share.chapter.status !== ChapterStatus.COMPLETED) {
      throw new NotFoundException('Shared chapter PDF not found');
    }

    const absolutePath = join(process.cwd(), share.chapter.filePath);
    if (!existsSync(absolutePath)) {
      throw new NotFoundException('Shared chapter PDF not found');
    }

    return {
      absolutePath,
      filename: `${share.chapter.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'chapter'}.pdf`,
    };
  }

  async generateSummary(user: AuthUser, chapterId: string, force = false) {
    if (this.summaryGenerationLocks.has(chapterId)) {
      throw new ConflictException('Summary generation is already in progress');
    }
    this.summaryGenerationLocks.add(chapterId);

    try {
      const chapter = await this.prisma.chapter.findUnique({
        where: { id: chapterId },
        select: {
          id: true,
          status: true,
          summary: {
            select: {
              id: true,
            },
          },
          courseInstance: {
            select: {
              teacherId: true,
              semester: {
                select: {
                  id: true,
                  facultyId: true,
                },
              },
            },
          },
        },
      });

      if (!chapter) {
        throw new BadRequestException('Invalid chapterId');
      }

      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only generate summaries for their own chapters',
        );
      }

      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }

      if (chapter.status !== ChapterStatus.COMPLETED) {
        throw new ConflictException('Summary can only be generated for COMPLETED chapters');
      }

      if (chapter.summary && !force) {
        throw new ConflictException(
          'Summary already exists. Use force=true to regenerate summary',
        );
      }

      const chunks = await this.prisma.documentChunk.findMany({
        where: { chapterId },
        orderBy: { position: 'asc' },
        select: {
          content: true,
        },
      });

      if (!chunks.length) {
        throw new ConflictException('Cannot generate summary without processed chunks');
      }

      const fullText = chunks
        .map((chunk) => chunk.content.trim())
        .filter((content) => content.length > 0)
        .join('\n\n');

      if (!fullText) {
        throw new ConflictException('Cannot generate summary from empty chunk content');
      }

      const generated = await this.aiService.generateSummary(chapterId, fullText);
      if (generated.modelUsed === 'local-fallback') {
        throw new ServiceUnavailableException(
          'Summary provider fallback output is blocked. Retry when AI provider is available.',
        );
      }
      const summaryContent = JSON.stringify(generated.summary);

      const saved = await this.prisma.summary.upsert({
        where: { chapterId },
        create: {
          chapterId,
          content: summaryContent,
          modelUsed: generated.modelUsed,
          tokenUsage: generated.tokenUsage,
          generationMs: generated.generationMs,
        },
        update: {
          content: summaryContent,
          modelUsed: generated.modelUsed,
          tokenUsage: generated.tokenUsage,
          generationMs: generated.generationMs,
        },
        select: {
          chapterId: true,
          content: true,
          modelUsed: true,
          tokenUsage: true,
          generationMs: true,
          updatedAt: true,
        },
      });

      return {
        chapterId: saved.chapterId,
        summary: this.parseSummaryContent(saved.content),
        metadata: {
          modelUsed: saved.modelUsed,
          tokenUsage: saved.tokenUsage,
          generationMs: saved.generationMs,
        },
        regeneratedAt: saved.updatedAt,
      };
    } finally {
      this.summaryGenerationLocks.delete(chapterId);
    }
  }

  async generateMindMap(user: AuthUser, chapterId: string, force = false) {
    if (this.mindMapGenerationLocks.has(chapterId)) {
      throw new ConflictException('Mind map generation is already in progress');
    }
    this.mindMapGenerationLocks.add(chapterId);

    try {
      const chapter = await this.prisma.chapter.findUnique({
        where: { id: chapterId },
        select: {
          id: true,
          status: true,
          mindMap: {
            select: {
              id: true,
            },
          },
          courseInstance: {
            select: {
              teacherId: true,
              semester: {
                select: {
                  facultyId: true,
                },
              },
            },
          },
        },
      });

      if (!chapter) {
        throw new BadRequestException('Invalid chapterId');
      }

      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only generate mind maps for their own chapters',
        );
      }

      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }

      if (chapter.status !== ChapterStatus.COMPLETED) {
        throw new ConflictException('Mind map can only be generated for COMPLETED chapters');
      }

      if (chapter.mindMap && !force) {
        throw new ConflictException(
          'Mind map already exists. Use force=true to regenerate mind map',
        );
      }

      const chunks = await this.prisma.documentChunk.findMany({
        where: { chapterId },
        orderBy: { position: 'asc' },
        select: {
          content: true,
        },
      });

      if (!chunks.length) {
        throw new ConflictException('Cannot generate mind map without processed chunks');
      }

      const fullText = chunks
        .map((chunk) => chunk.content.trim())
        .filter((content) => content.length > 0)
        .join('\n\n');

      if (!fullText) {
        throw new ConflictException('Cannot generate mind map from empty chunk content');
      }

      const mindMapSource = await this.buildMindMapSourceText(chapterId, chapter.id);
      const generated = await this.aiService.generateMindMap(chapterId, mindMapSource);
      if (generated.modelUsed === 'local-fallback') {
        throw new ServiceUnavailableException(
          'Mind map provider fallback output is blocked. Retry when AI provider is available.',
        );
      }

      const saved = await this.prisma.mindMap.upsert({
        where: { chapterId },
        create: {
          chapterId,
          content: generated.mindMap as unknown as Prisma.InputJsonValue,
          modelUsed: generated.modelUsed,
          tokenUsage: generated.tokenUsage,
          generationMs: generated.generationMs,
        },
        update: {
          content: generated.mindMap as unknown as Prisma.InputJsonValue,
          modelUsed: generated.modelUsed,
          tokenUsage: generated.tokenUsage,
          generationMs: generated.generationMs,
        },
        select: {
          chapterId: true,
          content: true,
          modelUsed: true,
          tokenUsage: true,
          generationMs: true,
          updatedAt: true,
        },
      });

      return {
        chapterId: saved.chapterId,
        mindMap: this.parseMindMapContent(saved.content),
        metadata: {
          modelUsed: saved.modelUsed,
          tokenUsage: saved.tokenUsage,
          generationMs: saved.generationMs,
        },
        regeneratedAt: saved.updatedAt,
      };
    } finally {
      this.mindMapGenerationLocks.delete(chapterId);
    }
  }

  async getSummary(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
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
            chapterId: true,
            content: true,
            modelUsed: true,
            tokenUsage: true,
            generationMs: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (user.role === UserRole.STUDENT) {
      if (!chapter.courseInstance.enrollments.length) {
        throw new ForbiddenException(
          'Students can only access summaries in their enrolled courses',
        );
      }
    } else {
      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only access summaries for their own chapters',
        );
      }
      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }
    }

    if (!chapter.summary) {
      throw new NotFoundException('Summary not found');
    }

    return {
      chapterId: chapter.summary.chapterId,
      summary: this.parseSummaryContent(chapter.summary.content),
      metadata: {
        modelUsed: chapter.summary.modelUsed,
        tokenUsage: chapter.summary.tokenUsage,
        generationMs: chapter.summary.generationMs,
      },
      updatedAt: chapter.summary.updatedAt,
    };
  }

  async getMindMap(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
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
        mindMap: {
          select: {
            chapterId: true,
            content: true,
            modelUsed: true,
            tokenUsage: true,
            generationMs: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (user.role === UserRole.STUDENT) {
      if (!chapter.courseInstance.enrollments.length) {
        throw new ForbiddenException(
          'Students can only access mind maps in their enrolled courses',
        );
      }
    } else {
      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only access mind maps for their own chapters',
        );
      }
      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }
    }

    if (!chapter.mindMap) {
      throw new NotFoundException('Mind map not found');
    }

    return {
      chapterId: chapter.mindMap.chapterId,
      mindMap: this.parseMindMapContent(chapter.mindMap.content),
      metadata: {
        modelUsed: chapter.mindMap.modelUsed,
        tokenUsage: chapter.mindMap.tokenUsage,
        generationMs: chapter.mindMap.generationMs,
      },
      updatedAt: chapter.mindMap.updatedAt,
    };
  }

  async deleteSummary(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException(
        'Teachers can only delete summaries for their own chapters',
      );
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }

    const deleted = await this.prisma.summary.deleteMany({
      where: { chapterId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Summary not found');
    }

    return {
      message: 'Summary deleted',
      chapterId,
    };
  }

  async deleteMindMap(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException(
        'Teachers can only delete mind maps for their own chapters',
      );
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }

    const deleted = await this.prisma.mindMap.deleteMany({
      where: { chapterId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Mind map not found');
    }

    return {
      message: 'Mind map deleted',
      chapterId,
    };
  }

  async generateVideoRecommendations(
    user: AuthUser,
    chapterId: string,
    force = false,
  ) {
    if (this.videoGenerationLocks.has(chapterId)) {
      throw new ConflictException('Video recommendation generation is already in progress');
    }
    this.videoGenerationLocks.add(chapterId);

    try {
      const chapter = await this.prisma.chapter.findUnique({
        where: { id: chapterId },
        select: {
          id: true,
          title: true,
          status: true,
          videoRecommendations: {
            select: {
              id: true,
            },
          },
          summary: {
            select: {
              content: true,
            },
          },
          courseInstance: {
            select: {
              teacherId: true,
              semester: {
                select: {
                  facultyId: true,
                },
              },
              courseTemplate: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });

      if (!chapter) {
        throw new BadRequestException('Invalid chapterId');
      }

      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only generate video recommendations for their own chapters',
        );
      }

      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }

      if (chapter.status !== ChapterStatus.COMPLETED) {
        throw new ConflictException(
          'Video recommendations can only be generated for COMPLETED chapters',
        );
      }

      if (chapter.videoRecommendations && !force) {
        throw new ConflictException(
          'Video recommendations already exist. Use force=true to regenerate them',
        );
      }

      const summary = chapter.summary?.content
        ? this.parseSummaryContent(chapter.summary.content)
        : undefined;

      const videoTopicSource = summary
        ? this.toStructuredSummaryText(summary)
        : await this.buildMindMapSourceText(chapterId, chapter.id);
      const extractedTopics = await this.aiService.extractVideoTopics(
        chapterId,
        videoTopicSource,
      );

      const recommendations = await this.youtubeService.recommendChapterVideos({
        chapterTitle: chapter.title,
        courseName: chapter.courseInstance.courseTemplate.name,
        topics: extractedTopics.topics,
      });

      const saved = await this.prisma.chapterVideoRecommendation.upsert({
        where: { chapterId },
        create: {
          chapterId,
          provider: 'youtube',
          content: recommendations as unknown as Prisma.InputJsonValue,
        },
        update: {
          provider: 'youtube',
          content: recommendations as unknown as Prisma.InputJsonValue,
        },
        select: {
          chapterId: true,
          provider: true,
          content: true,
          updatedAt: true,
        },
      });

      return {
        chapterId: saved.chapterId,
        provider: saved.provider,
        recommendations: this.parseVideoRecommendationContent(saved.content),
        regeneratedAt: saved.updatedAt,
      };
    } finally {
      this.videoGenerationLocks.delete(chapterId);
    }
  }

  async getVideoRecommendations(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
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
        videoRecommendations: {
          select: {
            chapterId: true,
            provider: true,
            content: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (user.role === UserRole.STUDENT) {
      if (!chapter.courseInstance.enrollments.length) {
        throw new ForbiddenException(
          'Students can only access videos in their enrolled courses',
        );
      }
    } else {
      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only access video recommendations for their own chapters',
        );
      }
      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }
    }

    if (!chapter.videoRecommendations) {
      throw new NotFoundException('Video recommendations not found');
    }

    return {
      chapterId: chapter.videoRecommendations.chapterId,
      provider: chapter.videoRecommendations.provider,
      recommendations: this.parseVideoRecommendationContent(
        chapter.videoRecommendations.content,
      ),
      updatedAt: chapter.videoRecommendations.updatedAt,
    };
  }

  async deleteVideoRecommendations(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException(
        'Teachers can only delete video recommendations for their own chapters',
      );
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }

    const deleted = await this.prisma.chapterVideoRecommendation.deleteMany({
      where: { chapterId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Video recommendations not found');
    }

    return {
      message: 'Video recommendations deleted',
      chapterId,
    };
  }

  async generateQuiz(
    user: AuthUser,
    chapterId: string,
    options: GenerateQuizOptionsDto,
    force = false,
  ) {
    if (this.quizGenerationLocks.has(chapterId)) {
      throw new ConflictException('Quiz generation is already in progress');
    }
    this.quizGenerationLocks.add(chapterId);

    try {
      const chapter = await this.prisma.chapter.findUnique({
        where: { id: chapterId },
        select: {
          id: true,
          status: true,
          quiz: {
            select: {
              id: true,
            },
          },
          courseInstance: {
            select: {
              teacherId: true,
              semester: {
                select: {
                  facultyId: true,
                },
              },
            },
          },
        },
      });

      if (!chapter) {
        throw new BadRequestException('Invalid chapterId');
      }

      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only generate quizzes for their own chapters',
        );
      }

      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }

      if (chapter.status !== ChapterStatus.COMPLETED) {
        throw new ConflictException('Quiz can only be generated for COMPLETED chapters');
      }

      if (chapter.quiz && !force) {
        throw new ConflictException('Quiz already exists. Use force=true to regenerate quiz');
      }

      const chunks = await this.prisma.documentChunk.findMany({
        where: { chapterId },
        orderBy: { position: 'asc' },
        select: {
          content: true,
        },
      });

      if (!chunks.length) {
        throw new ConflictException('Cannot generate quiz without processed chunks');
      }

      const fullText = chunks
        .map((chunk) => chunk.content.trim())
        .filter((content) => content.length > 0)
        .join('\n\n');

      if (!fullText) {
        throw new ConflictException('Cannot generate quiz from empty chunk content');
      }

      const generated = await this.aiService.generateQuiz(chapterId, fullText, {
        questionCount: options.questionCount,
        difficulty: options.difficulty,
      });
      if (generated.modelUsed === 'local-fallback') {
        throw new ServiceUnavailableException(
          'Quiz provider fallback output is blocked. Retry when AI provider is available.',
        );
      }
      const saved = await this.prisma.quiz.upsert({
        where: { chapterId },
        create: {
          chapterId,
          content: generated.quiz as unknown as Prisma.InputJsonValue,
        },
        update: {
          content: generated.quiz as unknown as Prisma.InputJsonValue,
        },
        select: {
          chapterId: true,
          content: true,
          updatedAt: true,
        },
      });

      return {
        chapterId: saved.chapterId,
        quiz: this.parseQuizContent(saved.content),
        metadata: {
          modelUsed: generated.modelUsed,
          tokenUsage: generated.tokenUsage,
          generationMs: generated.generationMs,
        },
        regeneratedAt: saved.updatedAt,
      };
    } finally {
      this.quizGenerationLocks.delete(chapterId);
    }
  }

  async getQuiz(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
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
        quiz: {
          select: {
            chapterId: true,
            content: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (user.role === UserRole.STUDENT) {
      if (!chapter.courseInstance.enrollments.length) {
        throw new ForbiddenException(
          'Students can only access quizzes in their enrolled courses',
        );
      }
    } else {
      if (chapter.courseInstance.teacherId !== user.sub) {
        throw new ForbiddenException(
          'Teachers can only access quizzes for their own chapters',
        );
      }
      if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Chapter faculty mismatch');
      }
    }

    if (!chapter.quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return {
      chapterId: chapter.quiz.chapterId,
      quiz: this.parseQuizContent(chapter.quiz.content),
      updatedAt: chapter.quiz.updatedAt,
    };
  }

  async deleteQuiz(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException(
        'Teachers can only delete quizzes for their own chapters',
      );
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }

    const deleted = await this.prisma.quiz.deleteMany({
      where: { chapterId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Quiz not found');
    }

    return {
      message: 'Quiz deleted',
      chapterId,
    };
  }

  async deleteChapter(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        title: true,
        status: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: {
              select: {
                facultyId: true,
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }

    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException('Teachers can only delete chapters in their own courses');
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }
    await this.prisma.chapter.delete({
      where: { id: chapterId },
    });

    return {
      message: 'Chapter deleted',
      chapterId,
      title: chapter.title,
      deletedStatus: chapter.status,
    };
  }

  private async runLearningPackageGeneration(
    user: AuthUser,
    chapterId: string,
    force: boolean,
  ) {
    const setStep = (
      step: 'summary' | 'quiz' | 'mindMap' | 'videos',
      status: 'pending' | 'running' | 'ready' | 'failed' | 'skipped',
    ) => {
      const current = this.packageGenerationProgress.get(chapterId);
      if (!current) return;
      current.steps[step] = status;
      current.updatedAt = new Date();
      this.packageGenerationProgress.set(chapterId, current);
    };

    const runStep = async (
      step: 'summary' | 'quiz' | 'mindMap' | 'videos',
      task: () => Promise<unknown>,
    ) => {
      const current = this.packageGenerationProgress.get(chapterId);
      if (current?.steps[step] === 'ready') {
        setStep(step, 'skipped');
        return;
      }
      setStep(step, 'running');
      await task();
      setStep(step, 'ready');
    };

    try {
      await runStep('summary', () => this.generateSummary(user, chapterId, force));
      await runStep('quiz', () =>
        this.generateQuiz(user, chapterId, { questionCount: 10, difficulty: 'medium' }, force),
      );
      await runStep('mindMap', () => this.generateMindMap(user, chapterId, force));
      await runStep('videos', () => this.generateVideoRecommendations(user, chapterId, force));

      const current = this.packageGenerationProgress.get(chapterId);
      if (current) {
        current.state = 'completed';
        current.updatedAt = new Date();
        this.packageGenerationProgress.set(chapterId, current);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Learning package generation failed';
      const current = this.packageGenerationProgress.get(chapterId);
      if (current) {
        const runningStep = Object.entries(current.steps).find(([, status]) => status === 'running')?.[0] as
          | 'summary'
          | 'quiz'
          | 'mindMap'
          | 'videos'
          | undefined;
        if (runningStep) {
          current.steps[runningStep] = 'failed';
        }
        current.state = 'failed';
        current.error = message;
        current.updatedAt = new Date();
        this.packageGenerationProgress.set(chapterId, current);
      }
      this.logger.error(`Learning package generation failed for chapter ${chapterId}: ${message}`);
    }
  }

  private async validateTeacherChapterAccess(user: AuthUser, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        status: true,
        courseInstance: {
          select: {
            teacherId: true,
            semester: { select: { facultyId: true } },
          },
        },
      },
    });

    if (!chapter) {
      throw new BadRequestException('Invalid chapterId');
    }
    if (chapter.courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException('Teachers can only manage their own chapters');
    }
    if (chapter.courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Chapter faculty mismatch');
    }
    if (chapter.status !== ChapterStatus.COMPLETED) {
      throw new ConflictException('Learning package can only be generated for COMPLETED chapters');
    }

    return chapter;
  }

  private async getArtifactPresence(chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        summary: { select: { id: true } },
        quiz: { select: { id: true } },
        mindMap: { select: { id: true } },
        videoRecommendations: { select: { id: true } },
      },
    });

    return {
      summary: Boolean(chapter?.summary),
      quiz: Boolean(chapter?.quiz),
      mindMap: Boolean(chapter?.mindMap),
      videos: Boolean(chapter?.videoRecommendations),
    };
  }

  private async createUniqueShareId() {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const shareId = randomBytes(9).toString('base64url');
      const existing = await this.prisma.chapterShare.findUnique({
        where: { shareId },
        select: { id: true },
      });
      if (!existing) {
        return shareId;
      }
    }
    return randomUUID().replace(/-/g, '');
  }

  private async processChapterInBackground(
    chapterId: string,
    normalizedFilePath: string,
  ): Promise<void> {
    try {
      const absoluteFilePath = join(process.cwd(), normalizedFilePath);
      const extractedText = await extractTextFromPdf(absoluteFilePath);
      if (!extractedText.trim()) {
        throw new Error('Extracted PDF text is empty');
      }

      const processed = await this.aiService.processChapter(chapterId, extractedText);

      await this.prisma.$transaction(async (tx) => {
        await tx.documentChunk.deleteMany({ where: { chapterId } });

        for (const [position, chunk] of processed.chunks.entries()) {
          const vectorLiteral = this.toVectorLiteral(chunk.embedding);
          await tx.$executeRaw(
            Prisma.sql`
              INSERT INTO "DocumentChunk" ("id", "chapterId", "position", "content", "embedding", "createdAt")
              VALUES (
                ${randomUUID()}::uuid,
                ${chapterId}::uuid,
                ${position},
                ${chunk.content},
                ${vectorLiteral}::vector,
                NOW()
              )
            `,
          );
        }

        await tx.chapter.update({
          where: { id: chapterId },
          data: { status: ChapterStatus.COMPLETED },
        });
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Chapter ${chapterId} processing failed: ${message}`);

      await this.prisma.chapter
        .update({
          where: { id: chapterId },
          data: { status: ChapterStatus.FAILED },
        })
        .catch((updateError) => {
          const failureMessage =
            updateError instanceof Error ? updateError.message : 'Unknown error';
          this.logger.error(
            `Failed to mark chapter ${chapterId} as FAILED: ${failureMessage}`,
          );
        });
    }
  }

  private toVectorLiteral(values: number[]): string {
    return `[${values.join(',')}]`;
  }

  private parseSummaryContent(content: string) {
    try {
      return JSON.parse(content) as {
        overview: string;
        key_concepts: Array<{ term: string; explanation: string }>;
        important_points: string[];
        definitions: Array<{ term: string; definition: string }>;
      };
    } catch {
      throw new Error('Stored summary content is invalid JSON');
    }
  }

  private parseMindMapContent(content: Prisma.JsonValue) {
    if (!content || typeof content !== 'object') {
      throw new Error('Stored mind map content is invalid JSON');
    }

    const payload = content as {
      nodes?: Array<{
        id?: string;
        label?: string;
        type?: string;
        description?: string;
      }>;
      edges?: Array<{
        from?: string;
        to?: string;
        relation?: string;
      }>;
      title?: string;
      central_topic?: string;
      branches?: Array<{
        title?: string;
        summary?: string;
        children?: Array<{
          title?: string;
          details?: string[];
        }>;
      }>;
    };

    const isGraphFormat =
      Array.isArray(payload.nodes) &&
      Array.isArray(payload.edges) &&
      payload.nodes.every((node) => {
        return (
          node &&
          typeof node.id === 'string' &&
          typeof node.label === 'string' &&
          (node.type === 'core' || node.type === 'subconcept' || node.type === 'example') &&
          typeof node.description === 'string'
        );
      }) &&
      payload.edges.every((edge) => {
        return (
          edge &&
          typeof edge.from === 'string' &&
          typeof edge.to === 'string' &&
          (edge.relation === 'defines' ||
            edge.relation === 'requires' ||
            edge.relation === 'part_of' ||
            edge.relation === 'leads_to' ||
            edge.relation === 'example_of')
        );
      });

    if (isGraphFormat) {
      return payload as {
        nodes: Array<{
          id: string;
          label: string;
          type: 'core' | 'subconcept' | 'example';
          description: string;
        }>;
        edges: Array<{
          from: string;
          to: string;
          relation: 'defines' | 'requires' | 'part_of' | 'leads_to' | 'example_of';
        }>;
      };
    }

    const isLegacyFormat =
      typeof payload.title === 'string' &&
      typeof payload.central_topic === 'string' &&
      Array.isArray(payload.branches) &&
      payload.branches.every((branch) => {
        return (
          branch &&
          typeof branch.title === 'string' &&
          typeof branch.summary === 'string' &&
          Array.isArray(branch.children) &&
          branch.children.every((child) => {
            return (
              child &&
              typeof child.title === 'string' &&
              Array.isArray(child.details) &&
              child.details.every((detail) => typeof detail === 'string')
            );
          })
        );
      });

    if (!isLegacyFormat) {
      throw new Error('Stored mind map content is invalid JSON');
    }

    return this.convertLegacyMindMapContent(payload as {
      title: string;
      central_topic: string;
      branches: Array<{
        title: string;
        summary: string;
        children: Array<{
          title: string;
          details: string[];
        }>;
      }>;
    });
  }

  private convertLegacyMindMapContent(payload: {
    title: string;
    central_topic: string;
    branches: Array<{
      title: string;
      summary: string;
      children: Array<{
        title: string;
        details: string[];
      }>;
    }>;
  }) {
    const slugify = (value: string) =>
      value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'node';

    const trimText = (value: string, fallback: string) => {
      const normalized = value.trim().replace(/\s+/g, ' ');
      return normalized || fallback;
    };

    const ensureDescription = (value: string, fallback: string) => {
      const normalized = trimText(value, fallback);
      const words = normalized.split(' ').slice(0, 20).join(' ');
      return words || fallback;
    };

    const nodeIds = new Set<string>();
    const nodes: Array<{
      id: string;
      label: string;
      type: 'core' | 'subconcept' | 'example';
      description: string;
    }> = [];
    const edges: Array<{
      from: string;
      to: string;
      relation: 'defines' | 'requires' | 'part_of' | 'leads_to' | 'example_of';
    }> = [];

    const makeId = (seed: string) => {
      const base = slugify(seed);
      let candidate = base;
      let suffix = 2;
      while (nodeIds.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      nodeIds.add(candidate);
      return candidate;
    };

    const coreId = makeId(payload.central_topic);
    nodes.push({
      id: coreId,
      label: trimText(payload.central_topic, payload.title),
      type: 'core',
      description: ensureDescription(payload.title, 'Primary chapter concept.'),
    });

    payload.branches.forEach((branch) => {
      const branchId = makeId(branch.title);
      nodes.push({
        id: branchId,
        label: trimText(branch.title, 'Concept'),
        type: 'subconcept',
        description: ensureDescription(branch.summary, 'Supporting concept from this chapter.'),
      });
      edges.push({
        from: branchId,
        to: coreId,
        relation: 'part_of',
      });

      branch.children.forEach((child) => {
        const childId = makeId(`${branch.title}-${child.title}`);
        nodes.push({
          id: childId,
          label: trimText(child.title, 'Example'),
          type: 'example',
          description: ensureDescription(
            child.details.join(' '),
            `Example related to ${branch.title}.`,
          ),
        });
        edges.push({
          from: childId,
          to: branchId,
          relation: 'example_of',
        });
      });
    });

    return {
      nodes,
      edges,
    };
  }

  private async buildMindMapSourceText(chapterId: string, chapterRecordId: string) {
    const chapterWithSummary = await this.prisma.chapter.findUnique({
      where: { id: chapterRecordId },
      select: {
        summary: {
          select: {
            content: true,
          },
        },
      },
    });

    if (chapterWithSummary?.summary?.content) {
      const summary = this.parseSummaryContent(chapterWithSummary.summary.content);
      return this.toStructuredSummaryText(summary);
    }

    const chunks = await this.prisma.documentChunk.findMany({
      where: { chapterId },
      orderBy: { position: 'asc' },
      select: {
        content: true,
      },
    });

    const fullText = chunks
      .map((chunk) => chunk.content.trim())
      .filter((content) => content.length > 0)
      .join('\n\n');

    if (!fullText) {
      throw new ConflictException('Cannot build chapter context from empty chunk content');
    }

    return fullText;
  }

  private toStructuredSummaryText(summary: {
    overview: string;
    key_concepts: Array<{ term: string; explanation: string }>;
    important_points: string[];
    definitions: Array<{ term: string; definition: string }>;
  }) {
    const sections = [
      `Overview:\n${summary.overview}`,
      `Key Concepts:\n${summary.key_concepts
        .map((item) => `- ${item.term}: ${item.explanation}`)
        .join('\n')}`,
      `Important Points:\n${summary.important_points.map((item) => `- ${item}`).join('\n')}`,
      `Definitions:\n${summary.definitions
        .map((item) => `- ${item.term}: ${item.definition}`)
        .join('\n')}`,
    ];

    return sections.filter((item) => item.trim()).join('\n\n');
  }

  private parseVideoRecommendationContent(content: Prisma.JsonValue) {
    if (!content || typeof content !== 'object') {
      throw new Error('Stored video recommendation content is invalid JSON');
    }

    const payload = content as {
      title?: string;
      query?: string;
      videos?: Array<{
        videoId?: string;
        title?: string;
        channelTitle?: string;
        description?: string;
        thumbnailUrl?: string;
        publishedAt?: string;
        url?: string;
        matchedTopic?: string;
        matchReason?: string;
      }>;
    };

    const isValid =
      typeof payload.title === 'string' &&
      typeof payload.query === 'string' &&
      Array.isArray(payload.videos) &&
      payload.videos.every((video) => {
        return (
          video &&
          typeof video.videoId === 'string' &&
          typeof video.title === 'string' &&
          typeof video.channelTitle === 'string' &&
          typeof video.description === 'string' &&
          typeof video.thumbnailUrl === 'string' &&
          typeof video.publishedAt === 'string' &&
          typeof video.url === 'string' &&
          typeof video.matchedTopic === 'string' &&
          typeof video.matchReason === 'string'
        );
      });

    if (!isValid) {
      throw new Error('Stored video recommendation content is invalid JSON');
    }

    return payload as {
      title: string;
      query: string;
      videos: Array<{
        videoId: string;
        title: string;
        channelTitle: string;
        description: string;
        thumbnailUrl: string;
        publishedAt: string;
        url: string;
        matchedTopic: string;
        matchReason: string;
      }>;
    };
  }

  private parseQuizContent(content: Prisma.JsonValue) {
    if (!content || typeof content !== 'object') {
      throw new Error('Stored quiz content is invalid JSON');
    }

    const payload = content as {
      title?: string;
      questions?: Array<{
        id?: string;
        type?: string;
        question?: string;
        options?: string[];
        correctIndex?: number;
        explanation?: string;
      }>;
    };

    if (!payload.title || typeof payload.title !== 'string' || !Array.isArray(payload.questions)) {
      throw new Error('Stored quiz content is invalid JSON');
    }

    const isValid = payload.questions.every((item) => {
      return (
        item &&
        typeof item.id === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          item.id,
        ) &&
        item.type === 'mcq' &&
        typeof item.question === 'string' &&
        Array.isArray(item.options) &&
        item.options.length === 4 &&
        item.options.every((option) => typeof option === 'string') &&
        Number.isInteger(item.correctIndex) &&
        (item.correctIndex as number) >= 0 &&
        (item.correctIndex as number) <= 3 &&
        typeof item.explanation === 'string'
      );
    });

    if (!isValid) {
      throw new Error('Stored quiz content is invalid JSON');
    }

    return payload as {
      title: string;
      questions: Array<{
        id: string;
        type: 'mcq';
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>;
    };
  }
}
