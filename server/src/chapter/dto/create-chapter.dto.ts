import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateChapterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title: string;

  @IsUUID()
  courseInstanceId: string;
}
