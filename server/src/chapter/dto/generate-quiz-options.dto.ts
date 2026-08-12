import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class GenerateQuizOptionsDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  questionCount?: number;

  @IsOptional()
  @IsIn(['easy', 'medium', 'hard'])
  difficulty?: 'easy' | 'medium' | 'hard';
}
