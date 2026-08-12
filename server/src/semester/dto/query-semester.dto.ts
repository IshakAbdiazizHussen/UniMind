import { IsUUID } from 'class-validator';

export class QuerySemesterDto {
  @IsUUID()
  facultyId: string;
}
