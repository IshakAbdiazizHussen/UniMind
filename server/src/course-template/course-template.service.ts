import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthUser } from '../auth/types/auth-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseTemplateDto } from './dto/create-course-template.dto';
import { QueryCourseTemplateDto } from './dto/query-course-template.dto';

@Injectable()
export class CourseTemplateService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthUser, dto: CreateCourseTemplateDto) {
    if (dto.facultyId !== user.facultyId) {
      throw new ForbiddenException(
        'Teacher can only create templates in their own faculty',
      );
    }

    const faculty = await this.prisma.faculty.findUnique({
      where: { id: dto.facultyId },
      select: { id: true },
    });

    if (!faculty) {
      throw new BadRequestException('Invalid facultyId');
    }

    try {
      return await this.prisma.courseTemplate.create({
        data: {
          name: dto.name.trim(),
          facultyId: dto.facultyId,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Course template with this name already exists in this faculty',
        );
      }
      throw error;
    }
  }

  async findAll(user: AuthUser, query: QueryCourseTemplateDto) {
    const targetFacultyId = query.facultyId ?? user.facultyId;

    if (targetFacultyId !== user.facultyId) {
      throw new ForbiddenException(
        'You can only access course templates in your faculty',
      );
    }

    return this.prisma.courseTemplate.findMany({
      where: { facultyId: targetFacultyId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
