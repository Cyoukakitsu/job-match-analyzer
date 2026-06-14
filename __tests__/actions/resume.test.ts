import { getResume, saveResumeText, saveResumePdf } from '@/actions/resume';

const mockSingle = jest.fn();
const mockInsert = jest.fn();
const mockUpdate = jest.fn();
const mockUpload = jest.fn();

const mockUpdateChain = { eq: jest.fn() };
const mockFrom = jest.fn();

jest.mock('@/lib/supabase-server', () => ({
  createServerClient: () => ({
    from: mockFrom,
    storage: {
      from: () => ({ upload: mockUpload }),
    },
  }),
}));

jest.mock('@/lib/pdf', () => ({
  extractTextFromPdf: jest.fn().mockResolvedValue('抽出されたPDFテキスト'),
}));

beforeEach(() => {
  jest.clearAllMocks();

  const mockSelectChain = {
    order: () => ({ limit: () => ({ single: mockSingle }) }),
  };

  mockUpdateChain.eq.mockResolvedValue({ data: null, error: null });

  mockFrom.mockImplementation(() => ({
    select: () => mockSelectChain,
    insert: mockInsert,
    update: () => mockUpdateChain,
  }));

  mockInsert.mockResolvedValue({ data: null, error: null });
  mockUpload.mockResolvedValue({ data: { path: 'resume-123.pdf' }, error: null });
});

describe('getResume', () => {
  it('returns null when no resume exists', async () => {
    mockSingle.mockResolvedValue({ data: null, error: null });
    const result = await getResume();
    expect(result).toBeNull();
  });

  it('returns resume data when one exists', async () => {
    const fakeResume = { id: 'abc', content: '私の経歴...', file_url: null, updated_at: '2026-01-01' };
    mockSingle.mockResolvedValue({ data: fakeResume, error: null });
    const result = await getResume();
    expect(result?.content).toBe('私の経歴...');
  });
});

describe('saveResumeText', () => {
  it('inserts new row when no resume exists', async () => {
    mockSingle.mockResolvedValue({ data: null, error: null });
    await saveResumeText('新しい履歴書テキスト');
    expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({ content: '新しい履歴書テキスト' }));
  });

  it('updates existing row when resume already exists', async () => {
    const existing = { id: 'existing-id', content: '旧テキスト', file_url: null, updated_at: '2026-01-01' };
    mockSingle.mockResolvedValue({ data: existing, error: null });
    await saveResumeText('更新されたテキスト');
    expect(mockUpdateChain.eq).toHaveBeenCalledWith('id', 'existing-id');
  });
});

describe('saveResumePdf', () => {
  it('throws when no file is provided in FormData', async () => {
    const formData = new FormData();
    await expect(saveResumePdf(formData)).rejects.toThrow('ファイルが見つかりません');
  });
});
