import {
  IsNumber,
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GenerateQuizRequestDto {
  @IsUUID()
  chapterId: string;

  @IsString()
  @MinLength(1)
  text: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  questionCount?: number;

  @IsOptional()
  @IsIn(['easy', 'medium', 'hard'])
  difficulty?: 'easy' | 'medium' | 'hard';
}

export class QuizQuestionDto {
  @IsUUID()
  id: string;

  @IsIn(['mcq'])
  type: 'mcq';

  @IsString()
  @MinLength(1)
  question: string;

  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  @MinLength(1, { each: true })
  options: string[];

  @IsInt()
  @Min(0)
  @IsIn([0, 1, 2, 3])
  correctIndex: number;

  @IsString()
  @MinLength(1)
  explanation: string;
}

export class GenerateQuizPayloadDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionDto)
  questions: QuizQuestionDto[];
}

export class GenerateQuizResponseDto {
  @IsString()
  @MinLength(1)
  chapterId: string;

  @ValidateNested()
  @Type(() => GenerateQuizPayloadDto)
  quiz: GenerateQuizPayloadDto;

  @IsString()
  @MinLength(1)
  modelUsed: string;

  @IsNumber()
  tokenUsage: number;

  @IsNumber()
  generationMs: number;
}
