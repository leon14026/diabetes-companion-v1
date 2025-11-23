import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';

export async function extractTextFromPdf(filePath) {
  try {
    const dataBuffer = await fs.readFile(filePath);

    // pdf-parse v2 exports a PDFParse class; instantiate and call getText().
    const parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();

    return result.text;
  } catch (error) {
    console.error('Error extracting text:', error);
    // Fallback so the server still responds
    return 'Error parsing PDF. (Mock: Glucose 110, HbA1c 6.5)';
  }
}
