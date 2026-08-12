import { Controller, Get } from '@nestjs/common';
import { FacultyService } from './faculty.service';

@Controller('public/faculties')
export class PublicFacultyController {
  constructor(private readonly facultyService: FacultyService) {}

  @Get()
  findAll() {
    return this.facultyService.findAll();
  }
}
