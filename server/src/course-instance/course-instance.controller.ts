import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthUser } from '../auth/types/auth-user.type';
import { CourseInstanceService } from './course-instance.service';
import { CreateCourseInstanceDto } from './dto/create-course-instance.dto';
import { QueryCourseInstanceDto } from './dto/query-course-instance.dto';

@Controller('course-instances')
@UseGuards(JwtAuthGuard)
export class CourseInstanceController {
  constructor(private readonly courseInstanceService: CourseInstanceService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  create(
    @Req() req: { user: AuthUser },
    @Body() dto: CreateCourseInstanceDto,
  ) {
    return this.courseInstanceService.create(req.user, dto);
  }

  @Get()
  findAll(
    @Req() req: { user: AuthUser },
    @Query() query: QueryCourseInstanceDto,
  ) {
    return this.courseInstanceService.findAll(req.user, query);
  }

  @Get('available')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  findAvailableForStudent(@Req() req: { user: AuthUser }) {
    return this.courseInstanceService.findAvailableForStudent(req.user);
  }

  @Post(':id/enroll')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  enroll(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.courseInstanceService.enrollStudent(req.user, id);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  remove(
    @Req() req: { user: AuthUser },
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.courseInstanceService.remove(req.user, id);
  }
}
