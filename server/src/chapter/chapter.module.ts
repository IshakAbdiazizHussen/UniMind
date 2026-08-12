import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { ChapterController, PublicChapterShareController } from './chapter.controller';
import { ChapterService } from './chapter.service';
import { YoutubeService } from '../youtube/youtube.service';

@Module({
  imports: [AiModule],
  controllers: [ChapterController, PublicChapterShareController],
  providers: [ChapterService, YoutubeService],
})
export class ChapterModule {}
