import { Body, Controller, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthUser } from '../auth/types/auth-user.type';
import { AskQuestionDto } from './dto/ask-question.dto';
import { RagService } from './rag.service';

@Controller('chapters')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post(':id/ask')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT, UserRole.TEACHER)
  ask(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) chapterId: string,
    @Body() dto: AskQuestionDto,
  ) {
    return this.ragService.askChapterQuestion(req.user, chapterId, dto);
  }

}

@Controller('share/chapter')
export class PublicRagController {
  constructor(private readonly ragService: RagService) {}

  @Post(':shareId/ask')
  askSharedChapter(
    @Param('shareId') shareId: string,
    @Body() dto: AskQuestionDto,
  ) {
    return this.ragService.askSharedChapterQuestion(shareId, dto);
  }
}
