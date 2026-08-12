import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QuerySemesterDto } from './dto/query-semester.dto';

@Injectable()
export class SemesterService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: QuerySemesterDto) {
    return this.prisma.semester.findMany({
      where: { facultyId: query.facultyId },
      select: {
        id: true,
        name: true,
        facultyId: true,
      },
      orderBy: { name: 'asc' },
    });
  }
}
