export type RagAnswerDto = {
  chapterId: string;
  answer: string;
  confidence: 'low' | 'medium' | 'high';
  evidence: Array<{ chunkPosition: number }>;
};
