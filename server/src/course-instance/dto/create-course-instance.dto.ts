import { IsUUID } from 'class-validator';

export class CreateCourseInstanceDto {
  @IsUUID()
  courseTemplateId: string;

  @IsUUID()
  semesterId: string;
}
