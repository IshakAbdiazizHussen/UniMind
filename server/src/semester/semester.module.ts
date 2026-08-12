import { Module } from '@nestjs/common';
import { SemesterController } from './semester.controller';
import { PublicSemesterController } from './public-semester.controller';
import { SemesterService } from './semester.service';

@Module({
  controllers: [SemesterController, PublicSemesterController],
  providers: [SemesterService]
})
export class SemesterModule {}
