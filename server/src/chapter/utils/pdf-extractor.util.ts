import { readFile } from 'fs/promises';
import { PDFParse } from 'pdf-parse';

function normalizeExtractedText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractTextFromPdf(filePath: string): Promise<string> {
  const fileBuffer = await readFile(filePath);
  const parser = new PDFParse({ data: fileBuffer });
  try {
    const parsed = await parser.getText();
    return normalizeExtractedText(parsed.text ?? '');
  } finally {
    await parser.destroy();
  }
}
