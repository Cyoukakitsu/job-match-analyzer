export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // dynamic import で Next.js のバンドルから除外
  const { PDFParse } = await import('pdf-parse');
  const pdfParser = new PDFParse({ data: buffer });
  const result = await pdfParser.getText();
  return result.text.replace(/\s+/g, ' ').trim().slice(0, 20000);
}
