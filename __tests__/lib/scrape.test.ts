import { extractTextFromHtml } from '@/lib/scrape';

describe('extractTextFromHtml', () => {
  it('extracts main content and removes nav/footer', () => {
    const html = `
      <html><body>
        <nav>ナビゲーション</nav>
        <main><p>エンジニア募集。React経験3年以上。</p></main>
        <footer>フッター</footer>
      </body></html>
    `;
    const result = extractTextFromHtml(html);
    expect(result).toContain('エンジニア募集');
    expect(result).not.toContain('ナビゲーション');
    expect(result).not.toContain('フッター');
  });

  it('collapses extra whitespace', () => {
    const html = '<html><body><p>Hello   world\n\n  test</p></body></html>';
    const result = extractTextFromHtml(html);
    expect(result).toBe('Hello world test');
  });

  it('strips script and style tags', () => {
    const html = `
      <html><body>
        <script>var x = 1;</script>
        <style>.foo { color: red; }</style>
        <p>Job description content</p>
      </body></html>
    `;
    const result = extractTextFromHtml(html);
    expect(result).not.toContain('var x');
    expect(result).not.toContain('.foo');
    expect(result).toContain('Job description content');
  });

  it('truncates output to 8000 characters', () => {
    const longText = 'a'.repeat(10000);
    const html = `<html><body><p>${longText}</p></body></html>`;
    const result = extractTextFromHtml(html);
    expect(result.length).toBeLessThanOrEqual(8000);
  });
});
