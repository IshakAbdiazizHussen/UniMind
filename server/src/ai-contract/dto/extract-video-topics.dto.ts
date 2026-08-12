import { IsArray, IsNumber, IsString, IsUUID, MinLength } from 'class-validator';

export class ExtractVideoTopicsRequestDto {
  @IsUUID()
  chapterId: string;

  @IsString()
  @MinLength(1)
  text: string;
}

export class ExtractVideoTopicsResponseDto {
  @IsString()
  @MinLength(1)
  chapterId: string;

  @IsArray()
  @IsString({ each: true })
  @MinLength(1, { each: true })
  topics: string[];

  @IsString()
  @MinLength(1)
  modelUsed: string;

  @IsNumber()
  tokenUsage: number;

  @IsNumber()
  generationMs: number;
}
