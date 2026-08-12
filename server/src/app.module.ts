import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { FacultyModule } from './faculty/faculty.module';
import { SemesterModule } from './semester/semester.module';
import { CourseTemplateModule } from './course-template/course-template.module';
import { CourseInstanceModule } from './course-instance/course-instance.module';
import { ChapterModule } from './chapter/chapter.module';
import { RagModule } from './rag/rag.module';

@Module({
  imports: [PrismaModule, AuthModule, FacultyModule, SemesterModule, CourseTemplateModule, CourseInstanceModule, ChapterModule, RagModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
