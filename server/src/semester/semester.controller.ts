import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QuerySemesterDto } from './dto/query-semester.dto';
import { SemesterService } from './semester.service';

@Controller('semesters')
@UseGuards(JwtAuthGuard)
export class SemesterController {
  constructor(private readonly semesterService: SemesterService) {}

  @Get()
  findAll(@Query() query: QuerySemesterDto) {
    return this.semesterService.findAll(query);
  }
}
