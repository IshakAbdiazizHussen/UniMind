import {
  IsArray,
  IsNumber,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ProcessChapterRequestDto {
  @IsUUID()
  chapterId: string;

  @IsString()
  @MinLength(1)
  text: string;
}

export class ProcessChapterChunkDto {
  @IsString()
  @MinLength(1)
  content: string;

  @IsArray()
  @IsNumber({}, { each: true })
  embedding: number[];
}

export class ProcessChapterResponseDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcessChapterChunkDto)
  chunks: ProcessChapterChunkDto[];
}
