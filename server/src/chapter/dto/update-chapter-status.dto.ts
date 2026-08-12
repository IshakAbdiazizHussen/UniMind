import { IsEnum, IsIn } from 'class-validator';
import { ChapterStatus } from '@prisma/client';

export class UpdateChapterStatusDto {
  @IsEnum(ChapterStatus)
  @IsIn([ChapterStatus.COMPLETED, ChapterStatus.FAILED])
  status: ChapterStatus;
}
