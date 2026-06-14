import * as cheerio from 'cheerio';

export function extractTextFromHtml(html: string): string {
  const $ = cheerio.load(html);
  $('nav, footer, header, script, style, aside, [role="banner"], [role="navigation"]').remove();
  return $('body').text().replace(/\s+/g, ' ').trim().slice(0, 8000);
}

export async function scrapeUrl(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`URL の取得に失敗しました (${res.status})`);
  }
  const html = await res.text();
  return extractTextFromHtml(html);
}
