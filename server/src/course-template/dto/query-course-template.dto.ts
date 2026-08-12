import { IsOptional, IsUUID } from 'class-validator';

export class QueryCourseTemplateDto {
  @IsOptional()
  @IsUUID()
  facultyId?: string;
}
