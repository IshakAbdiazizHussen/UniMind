import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class RagEvidenceInputDto {
  @IsInt()
  @Min(0)
  chunkPosition: number;

  @IsString()
  @MinLength(1)
  content: string;
}

export class RagAnswerRequestDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  question: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RagEvidenceInputDto)
  chunks: RagEvidenceInputDto[];
}

export class RagEvidenceDto {
  @IsInt()
  @Min(0)
  chunkPosition: number;
}

export class RagAnswerResponseDto {
  @IsString()
  @MinLength(1)
  answer: string;

  @IsString()
  @IsIn(['low', 'medium', 'high'])
  confidence: 'low' | 'medium' | 'high';

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RagEvidenceDto)
  evidence: RagEvidenceDto[];
}
