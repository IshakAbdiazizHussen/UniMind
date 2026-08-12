import { Module } from '@nestjs/common';
import { FacultyController } from './faculty.controller';
import { FacultyService } from './faculty.service';
import { PublicFacultyController } from './public-faculty.controller';

@Module({
  controllers: [FacultyController, PublicFacultyController],
  providers: [FacultyService]
})
export class FacultyModule {}
