import { Module } from '@nestjs/common';
import { CourseTemplateController } from './course-template.controller';
import { CourseTemplateService } from './course-template.service';

@Module({
  controllers: [CourseTemplateController],
  providers: [CourseTemplateService]
})
export class CourseTemplateModule {}
