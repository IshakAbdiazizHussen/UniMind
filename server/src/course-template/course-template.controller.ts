import { Controller, Get, Post, Query, Body, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthUser } from '../auth/types/auth-user.type';
import { CourseTemplateService } from './course-template.service';
import { CreateCourseTemplateDto } from './dto/create-course-template.dto';
import { QueryCourseTemplateDto } from './dto/query-course-template.dto';

@Controller('course-templates')
@UseGuards(JwtAuthGuard)
export class CourseTemplateController {
  constructor(private readonly courseTemplateService: CourseTemplateService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  create(
    @Req() req: { user: AuthUser },
    @Body() dto: CreateCourseTemplateDto,
  ) {
    return this.courseTemplateService.create(req.user, dto);
  }

  @Get()
  findAll(
    @Req() req: { user: AuthUser },
    @Query() query: QueryCourseTemplateDto,
  ) {
    return this.courseTemplateService.findAll(req.user, query);
  }
}
