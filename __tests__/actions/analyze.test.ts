import { analyzeJob } from '@/actions/analyze';

const mockGetResume = jest.fn();
const mockScrapeUrl = jest.fn();
const mockAnalyzeMatch = jest.fn();

jest.mock('@/actions/resume', () => ({
  getResume: (...args: unknown[]) => mockGetResume(...args),
}));

jest.mock('@/lib/scrape', () => ({
  scrapeUrl: (...args: unknown[]) => mockScrapeUrl(...args),
}));

jest.mock('@/lib/openrouter', () => ({
  analyzeMatch: (...args: unknown[]) => mockAnalyzeMatch(...args),
}));

const fakeResume = { id: 'r1', content: '私はエンジニアです。Reactの経験5年。', file_url: null, updated_at: '2026-01-01' };
const fakeResult = { company_name: 'テスト株式会社', job_title: 'エンジニア', match_score: 85, priority: '首选' as const, analysis: '高いマッチ度。' };

beforeEach(() => {
  jest.clearAllMocks();
  mockGetResume.mockResolvedValue(fakeResume);
  mockScrapeUrl.mockResolvedValue('求人票の内容です。Reactエンジニアを募集しています。経験5年以上必要。スキルセット：JavaScript、TypeScript、React、Node.js。給与：600-900万円。');
  mockAnalyzeMatch.mockResolvedValue(fakeResult);
});

describe('analyzeJob', () => {
  it('throws when no resume is registered', async () => {
    mockGetResume.mockResolvedValue(null);
    await expect(analyzeJob({ mode: 'text', value: 'テキスト'.repeat(20) })).rejects.toThrow('履歴書を登録してください');
  });

  it('throws when resume content is empty', async () => {
    mockGetResume.mockResolvedValue({ ...fakeResume, content: '   ' });
    await expect(analyzeJob({ mode: 'text', value: 'テキスト'.repeat(20) })).rejects.toThrow('履歴書を登録してください');
  });

  it('throws when text mode JD is too short', async () => {
    await expect(analyzeJob({ mode: 'text', value: '短い' })).rejects.toThrow('JD テキストが短すぎます');
  });

  it('calls analyzeMatch with resume and JD text in text mode', async () => {
    const jd = '求人票の内容です。'.repeat(10);
    await analyzeJob({ mode: 'text', value: jd });
    expect(mockAnalyzeMatch).toHaveBeenCalledWith(fakeResume.content, jd.trim());
    expect(mockScrapeUrl).not.toHaveBeenCalled();
  });

  it('calls scrapeUrl and passes result to analyzeMatch in URL mode', async () => {
    await analyzeJob({ mode: 'url', value: 'https://example.com/job' });
    expect(mockScrapeUrl).toHaveBeenCalledWith('https://example.com/job');
    expect(mockAnalyzeMatch).toHaveBeenCalledWith(fakeResume.content, expect.stringContaining('求人票'));
  });

  it('throws when scraped URL text is too short', async () => {
    mockScrapeUrl.mockResolvedValue('短い');
    await expect(analyzeJob({ mode: 'url', value: 'https://example.com/job' })).rejects.toThrow('十分なテキストを取得できませんでした');
  });

  it('throws with user-friendly message when URL fetch fails', async () => {
    mockScrapeUrl.mockRejectedValue(new Error('network error'));
    await expect(analyzeJob({ mode: 'url', value: 'https://example.com/job' })).rejects.toThrow('URL の取得に失敗しました');
  });

  it('returns AnalysisResult on success', async () => {
    const result = await analyzeJob({ mode: 'text', value: '求人票テキストです。'.repeat(10) });
    expect(result).toEqual(fakeResult);
  });
});
