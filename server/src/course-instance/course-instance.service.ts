import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import { AuthUser } from '../auth/types/auth-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseInstanceDto } from './dto/create-course-instance.dto';
import { QueryCourseInstanceDto } from './dto/query-course-instance.dto';

@Injectable()
export class CourseInstanceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthUser, dto: CreateCourseInstanceDto) {
    const courseTemplate = await this.prisma.courseTemplate.findUnique({
      where: { id: dto.courseTemplateId },
      select: { id: true, facultyId: true },
    });

    if (!courseTemplate) {
      throw new BadRequestException('Invalid courseTemplateId');
    }

    if (courseTemplate.facultyId !== user.facultyId) {
      throw new ForbiddenException(
        'Course template must belong to the teacher faculty',
      );
    }

    const semester = await this.prisma.semester.findUnique({
      where: { id: dto.semesterId },
      select: { id: true, facultyId: true },
    });

    if (!semester) {
      throw new BadRequestException('Invalid semesterId');
    }

    if (semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Semester must belong to the teacher faculty');
    }

    try {
      return await this.prisma.courseInstance.create({
        data: {
          courseTemplateId: dto.courseTemplateId,
          semesterId: dto.semesterId,
          teacherId: user.sub,
        },
        include: {
          courseTemplate: true,
          semester: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Duplicate course instance for this teacher/template/semester',
        );
      }
      throw error;
    }
  }

  async findAll(user: AuthUser, query: QueryCourseInstanceDto) {
    if (user.role === UserRole.STUDENT) {
      return this.prisma.courseInstance.findMany({
        where: {
          enrollments: {
            some: {
              studentId: user.sub,
            },
          },
        },
        include: {
          courseTemplate: true,
          semester: true,
          teacher: {
            select: {
              id: true,
              fullName: true,
              email: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (query.semesterId) {
      const semester = await this.prisma.semester.findUnique({
        where: { id: query.semesterId },
        select: { id: true, facultyId: true },
      });

      if (!semester || semester.facultyId !== user.facultyId) {
        throw new ForbiddenException('Invalid semester filter');
      }
    }

    return this.prisma.courseInstance.findMany({
      where: {
        teacherId: user.sub,
        ...(query.semesterId ? { semesterId: query.semesterId } : {}),
      },
      include: {
        courseTemplate: true,
        semester: true,
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAvailableForStudent(user: AuthUser) {
    if (user.role !== UserRole.STUDENT) {
      throw new ForbiddenException('Only students can view available courses');
    }

    if (!user.semesterId) {
      throw new ForbiddenException('Student account is missing semesterId');
    }

    return this.prisma.courseInstance.findMany({
      where: {
        semesterId: user.semesterId,
        semester: {
          facultyId: user.facultyId,
        },
        enrollments: {
          none: {
            studentId: user.sub,
          },
        },
      },
      include: {
        courseTemplate: true,
        semester: true,
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async enrollStudent(user: AuthUser, courseInstanceId: string) {
    if (user.role !== UserRole.STUDENT) {
      throw new ForbiddenException('Only students can enroll in courses');
    }

    if (!user.semesterId) {
      throw new ForbiddenException('Student account is missing semesterId');
    }

    const courseInstance = await this.prisma.courseInstance.findUnique({
      where: { id: courseInstanceId },
      select: {
        id: true,
        semesterId: true,
        semester: {
          select: {
            facultyId: true,
          },
        },
      },
    });

    if (!courseInstance) {
      throw new NotFoundException('Course instance not found');
    }

    if (courseInstance.semesterId !== user.semesterId) {
      throw new ForbiddenException(
        'Students can only enroll in course instances from their semester',
      );
    }

    if (courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Course instance faculty mismatch');
    }

    try {
      const enrollment = await this.prisma.courseEnrollment.create({
        data: {
          studentId: user.sub,
          courseInstanceId: courseInstance.id,
        },
        select: {
          id: true,
          studentId: true,
          courseInstanceId: true,
          createdAt: true,
        },
      });
      return {
        message: 'Enrollment created',
        enrollment,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Student is already enrolled in this course');
      }
      throw error;
    }
  }

  async remove(user: AuthUser, courseInstanceId: string) {
    const courseInstance = await this.prisma.courseInstance.findUnique({
      where: { id: courseInstanceId },
      select: {
        id: true,
        teacherId: true,
        semester: {
          select: {
            facultyId: true,
          },
        },
        courseTemplate: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!courseInstance) {
      throw new NotFoundException('Course instance not found');
    }

    if (courseInstance.teacherId !== user.sub) {
      throw new ForbiddenException(
        'Teachers can only delete their own course instances',
      );
    }

    if (courseInstance.semester.facultyId !== user.facultyId) {
      throw new ForbiddenException('Course instance faculty mismatch');
    }

    const chapters = await this.prisma.chapter.findMany({
      where: { courseInstanceId },
      select: { id: true },
    });
    const chapterIds = chapters.map((chapter) => chapter.id);

    await this.prisma.$transaction(async (tx) => {
      if (chapterIds.length > 0) {
        await tx.documentChunk.deleteMany({
          where: {
            chapterId: { in: chapterIds },
          },
        });
        await tx.summary.deleteMany({
          where: {
            chapterId: { in: chapterIds },
          },
        });
        await tx.quiz.deleteMany({
          where: {
            chapterId: { in: chapterIds },
          },
        });
        await tx.chapter.deleteMany({
          where: { courseInstanceId },
        });
      }

      await tx.courseInstance.delete({
        where: { id: courseInstanceId },
      });
    });

    return {
      message: 'Course deleted',
      courseInstanceId,
      courseName: courseInstance.courseTemplate.name,
      deletedChapters: chapterIds.length,
    };
  }
}
