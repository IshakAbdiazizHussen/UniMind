import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsNumber,
  IsString,
  IsUUID,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class GenerateMindMapRequestDto {
  @IsUUID()
  chapterId: string;

  @IsString()
  @MinLength(1)
  text: string;
}

export class MindMapNodeDto {
  @IsString()
  @MinLength(1)
  id: string;

  @IsString()
  @MinLength(1)
  label: string;
}

export class MindMapNodeWithMetaDto extends MindMapNodeDto {
  @IsString()
  @MinLength(1)
  @IsIn(['core', 'subconcept', 'example'])
  type: 'core' | 'subconcept' | 'example';

  @IsString()
  @MinLength(1)
  description: string;
}

export class MindMapEdgeDto {
  @IsString()
  @MinLength(1)
  from: string;

  @IsString()
  @MinLength(1)
  to: string;

  @IsString()
  @IsIn(['defines', 'requires', 'part_of', 'leads_to', 'example_of'])
  relation: 'defines' | 'requires' | 'part_of' | 'leads_to' | 'example_of';
}

export class MindMapPayloadDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MindMapNodeWithMetaDto)
  nodes: MindMapNodeWithMetaDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MindMapEdgeDto)
  edges: MindMapEdgeDto[];
}

export class GenerateMindMapResponseDto {
  @IsString()
  @MinLength(1)
  chapterId: string;

  @ValidateNested()
  @Type(() => MindMapPayloadDto)
  mindMap: MindMapPayloadDto;

  @IsString()
  @MinLength(1)
  modelUsed: string;

  @IsNumber()
  tokenUsage: number;

  @IsNumber()
  generationMs: number;
}
