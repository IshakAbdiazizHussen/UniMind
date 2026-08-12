import { Controller, Get, Query } from '@nestjs/common';
import { IsUUID } from 'class-validator';
import { SemesterService } from './semester.service';

class PublicSemesterQueryDto {
  @IsUUID()
  facultyId: string;
}

@Controller('public/semesters')
export class PublicSemesterController {
  constructor(private readonly semesterService: SemesterService) {}

  @Get()
  findAll(@Query() query: PublicSemesterQueryDto) {
    return this.semesterService.findAll(query);
  }
}
