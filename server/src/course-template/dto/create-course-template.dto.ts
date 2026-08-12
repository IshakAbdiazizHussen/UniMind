import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateCourseTemplateDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsUUID()
  facultyId: string;
}
