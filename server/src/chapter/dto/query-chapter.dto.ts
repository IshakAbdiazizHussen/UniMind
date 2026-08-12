import { IsOptional, IsUUID } from 'class-validator';

export class QueryChapterDto {
  @IsOptional()
  @IsUUID()
  courseInstanceId?: string;
}
