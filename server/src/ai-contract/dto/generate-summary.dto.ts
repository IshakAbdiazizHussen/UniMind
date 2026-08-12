import { IsNumber, IsString, IsUUID, MinLength } from 'class-validator';
import { Type } from 'class-transformer';
import { IsArray, ValidateNested } from 'class-validator';

export class GenerateSummaryRequestDto {
  @IsUUID()
  chapterId: string;

  @IsString()
  @MinLength(1)
  text: string;
}

export class SummaryConceptDto {
  @IsString()
  @MinLength(1)
  term: string;

  @IsString()
  @MinLength(1)
  explanation: string;
}

export class SummaryDefinitionDto {
  @IsString()
  @MinLength(1)
  term: string;

  @IsString()
  @MinLength(1)
  definition: string;
}

export class SummaryPayloadDto {
  @IsString()
  @MinLength(1)
  overview: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SummaryConceptDto)
  key_concepts: SummaryConceptDto[];

  @IsArray()
  @IsString({ each: true })
  important_points: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SummaryDefinitionDto)
  definitions: SummaryDefinitionDto[];
}

export class GenerateSummaryResponseDto {
  @IsString()
  @MinLength(1)
  chapterId: string;

  @ValidateNested()
  @Type(() => SummaryPayloadDto)
  summary: SummaryPayloadDto;

  @IsString()
  @MinLength(1)
  modelUsed: string;

  @IsNumber()
  tokenUsage: number;

  @IsNumber()
  generationMs: number;
}
