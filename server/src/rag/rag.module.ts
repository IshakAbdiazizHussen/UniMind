import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { PublicRagController, RagController } from './rag.controller';
import { RagService } from './rag.service';

@Module({
  imports: [AiModule],
  controllers: [RagController, PublicRagController],
  providers: [RagService],
})
export class RagModule {}
