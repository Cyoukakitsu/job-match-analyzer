export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // dynamic import で Next.js のバンドルから除外
  // @ts-ignore
  const pdfParse = (await import('pdf-parse')).default;
  const result = await pdfParse(buffer);
  return result.text.replace(/\s+/g, ' ').trim().slice(0, 20000);
}
