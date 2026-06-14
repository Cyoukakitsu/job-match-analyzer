import { getAnalyses, saveAnalysis, deleteAnalysis } from '@/actions/history';
import type { AnalysisResult } from '@/types';

const mockInsert = jest.fn();
const mockDelete = jest.fn();
const mockDeleteEq = jest.fn();
const mockSelectOrder = jest.fn();
const mockFrom = jest.fn();

jest.mock('@/lib/supabase-server', () => ({
  createServerClient: () => ({ from: mockFrom }),
}));

const fakeAnalyses = [
  { id: 'a1', company_name: 'A社', job_title: 'エンジニア', jd_url: null, jd_text: 'jd1', match_score: 85, priority: '首选', ai_analysis: '良い', created_at: '2026-06-14' },
  { id: 'a2', company_name: 'B社', job_title: 'PM', jd_url: 'https://b.com', jd_text: 'jd2', match_score: 70, priority: '次选', ai_analysis: '普通', created_at: '2026-06-13' },
];

beforeEach(() => {
  jest.clearAllMocks();

  mockDeleteEq.mockResolvedValue({ error: null });
  mockInsert.mockResolvedValue({ error: null });

  mockFrom.mockImplementation(() => ({
    select: () => ({ order: mockSelectOrder }),
    insert: mockInsert,
    delete: () => ({ eq: mockDeleteEq }),
  }));
});

describe('getAnalyses', () => {
  it('returns analyses ordered by created_at desc', async () => {
    mockSelectOrder.mockResolvedValue({ data: fakeAnalyses, error: null });
    const result = await getAnalyses();
    expect(result).toHaveLength(2);
    expect(result[0].company_name).toBe('A社');
    expect(mockSelectOrder).toHaveBeenCalledWith('created_at', { ascending: false });
  });

  it('returns empty array when no analyses exist', async () => {
    mockSelectOrder.mockResolvedValue({ data: null, error: null });
    const result = await getAnalyses();
    expect(result).toEqual([]);
  });

  it('throws when supabase returns an error', async () => {
    mockSelectOrder.mockResolvedValue({ data: null, error: { message: 'DB error' } });
    await expect(getAnalyses()).rejects.toThrow('DB error');
  });
});

describe('saveAnalysis', () => {
  const result: AnalysisResult = {
    company_name: 'テスト株式会社',
    job_title: 'フロントエンドエンジニア',
    match_score: 80,
    priority: '次选',
    analysis: 'スキルがマッチしています。',
  };

  it('inserts analysis record with correct fields', async () => {
    await saveAnalysis(result, 'JD本文テキスト');
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        company_name: 'テスト株式会社',
        job_title: 'フロントエンドエンジニア',
        match_score: 80,
        priority: '次选',
        ai_analysis: 'スキルがマッチしています。',
        jd_text: 'JD本文テキスト',
        jd_url: null,
      }),
    );
  });

  it('includes jd_url when provided', async () => {
    await saveAnalysis(result, 'JD本文', 'https://example.com/job');
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ jd_url: 'https://example.com/job' }),
    );
  });
});

describe('deleteAnalysis', () => {
  it('deletes analysis by id', async () => {
    await deleteAnalysis('target-id');
    expect(mockDeleteEq).toHaveBeenCalledWith('id', 'target-id');
  });
});
