import { IsOptional, IsUUID } from 'class-validator';

export class QueryCourseInstanceDto {
  @IsOptional()
  @IsUUID()
  semesterId?: string;
}
