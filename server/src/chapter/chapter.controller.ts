import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  DefaultValuePipe,
  Get,
  Header,
  Param,
  ParseBoolPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRole } from '@prisma/client';
import { randomUUID } from 'crypto';
import { createReadStream, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthUser } from '../auth/types/auth-user.type';
import { InternalApiKeyGuard } from '../common/guards/internal-api-key.guard';
import { ChapterService } from './chapter.service';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { QueryChapterDto } from './dto/query-chapter.dto';
import { GenerateQuizOptionsDto } from './dto/generate-quiz-options.dto';
import { UpdateChapterStatusDto } from './dto/update-chapter-status.dto';
import { UpdateChapterTitleDto } from './dto/update-chapter-title.dto';

const chapterUploadPath = 'uploads/chapters';
mkdirSync(chapterUploadPath, { recursive: true });

@Controller('chapters')
export class ChapterController {
  constructor(private readonly chapterService: ChapterService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 20 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        const isPdf =
          file.mimetype === 'application/pdf' ||
          file.originalname.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
          return callback(new BadRequestException('Only PDF files are allowed'), false);
        }
        callback(null, true);
      },
      storage: diskStorage({
        destination: chapterUploadPath,
        filename: (_req, file, callback) => {
          const extension = extname(file.originalname) || '.pdf';
          callback(null, `${Date.now()}-${randomUUID()}${extension}`);
        },
      }),
    }),
  )
  async create(
    @Req() req: { user: AuthUser },
    @Body() dto: CreateChapterDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('PDF file is required');
    }
    const chapter = await this.chapterService.create(req.user, dto, file.path);
    return {
      message: 'Processing started',
      chapterId: chapter.id,
      status: chapter.status,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
    @Req() req: { user: AuthUser },
    @Query() query: QueryChapterDto,
  ) {
    return this.chapterService.findAll(req.user, query);
  }

  @Patch(':id/status')
  @UseGuards(InternalApiKeyGuard)
  updateStatus(
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Body() dto: UpdateChapterStatusDto,
  ) {
    return this.chapterService.updateStatus(chapterId, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  updateTitle(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Body() dto: UpdateChapterTitleDto,
  ) {
    return this.chapterService.updateChapterTitle(req.user, chapterId, dto);
  }

  @Post(':id/generate-summary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  generateSummary(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Query('force', new DefaultValuePipe(false), ParseBoolPipe) force: boolean,
  ) {
    return this.chapterService.generateSummary(req.user, chapterId, force);
  }

  @Post(':id/generate-learning-package')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  generateLearningPackage(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Query('force', new DefaultValuePipe(false), ParseBoolPipe) force: boolean,
  ) {
    return this.chapterService.generateLearningPackage(req.user, chapterId, force);
  }

  @Get(':id/learning-package-progress')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  getLearningPackageProgress(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.getLearningPackageProgress(req.user, chapterId);
  }

  @Post(':id/share')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  createShare(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Body() body: { whatsappGroupInviteUrl?: string },
  ) {
    return this.chapterService.createOrUpdateShare(
      req.user,
      chapterId,
      body.whatsappGroupInviteUrl,
    );
  }

  @Delete(':id/share')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  revokeShare(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.revokeShare(req.user, chapterId);
  }

  @Get(':id/summary')
  @UseGuards(JwtAuthGuard)
  getSummary(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.getSummary(req.user, chapterId);
  }

  @Delete(':id/summary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  deleteSummary(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.deleteSummary(req.user, chapterId);
  }

  @Post(':id/generate-mind-map')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  generateMindMap(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Query('force', new DefaultValuePipe(false), ParseBoolPipe) force: boolean,
  ) {
    return this.chapterService.generateMindMap(req.user, chapterId, force);
  }

  @Get(':id/mind-map')
  @UseGuards(JwtAuthGuard)
  getMindMap(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.getMindMap(req.user, chapterId);
  }

  @Delete(':id/mind-map')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  deleteMindMap(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.deleteMindMap(req.user, chapterId);
  }

  @Post(':id/generate-videos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  generateVideos(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Query('force', new DefaultValuePipe(false), ParseBoolPipe) force: boolean,
  ) {
    return this.chapterService.generateVideoRecommendations(req.user, chapterId, force);
  }

  @Get(':id/videos')
  @UseGuards(JwtAuthGuard)
  getVideos(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.getVideoRecommendations(req.user, chapterId);
  }

  @Delete(':id/videos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  deleteVideos(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.deleteVideoRecommendations(req.user, chapterId);
  }

  @Post(':id/generate-quiz')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  generateQuiz(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Body() options: GenerateQuizOptionsDto,
    @Query('force', new DefaultValuePipe(false), ParseBoolPipe) force: boolean,
  ) {
    return this.chapterService.generateQuiz(req.user, chapterId, options, force);
  }

  @Get(':id/quiz')
  @UseGuards(JwtAuthGuard)
  getQuiz(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.getQuiz(req.user, chapterId);
  }

  @Delete(':id/quiz')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  deleteQuiz(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.deleteQuiz(req.user, chapterId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER)
  remove(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
  ) {
    return this.chapterService.deleteChapter(req.user, chapterId);
  }
}

@Controller('share/chapter')
export class PublicChapterShareController {
  constructor(private readonly chapterService: ChapterService) {}

  @Get(':shareId')
  getWorkspace(@Param('shareId') shareId: string) {
    return this.chapterService.getShareWorkspace(shareId);
  }

  @Get(':shareId/pdf')
  @Header('Content-Type', 'application/pdf')
  async getPdf(@Param('shareId') shareId: string) {
    const pdf = await this.chapterService.getSharedPdf(shareId);
    return new StreamableFile(createReadStream(pdf.absolutePath), {
      disposition: `inline; filename="${pdf.filename}"`,
    });
  }
}
