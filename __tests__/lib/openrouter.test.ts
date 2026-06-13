import { buildPrompt, parseAnalysisResult } from '@/lib/openrouter';
import type { AnalysisResult } from '@/types';

describe('buildPrompt', () => {
  it('includes resume and jd text in prompt', () => {
    const prompt = buildPrompt('私の経歴...', '求人票テキスト...');
    expect(prompt).toContain('私の経歴');
    expect(prompt).toContain('求人票テキスト');
  });

  it('instructs AI to return JSON', () => {
    const prompt = buildPrompt('resume', 'jd');
    expect(prompt.toLowerCase()).toContain('json');
  });
});

describe('parseAnalysisResult', () => {
  it('parses a valid JSON string into AnalysisResult', () => {
    const raw: AnalysisResult = {
      company_name: '株式会社テスト',
      job_title: 'エンジニア',
      match_score: 87,
      priority: '首选',
      analysis: 'スキルが高度に一致しています。',
    };
    const result = parseAnalysisResult(JSON.stringify(raw));
    expect(result.match_score).toBe(87);
    expect(result.priority).toBe('首选');
    expect(result.company_name).toBe('株式会社テスト');
  });

  it('throws a descriptive error on invalid JSON', () => {
    expect(() => parseAnalysisResult('not json')).toThrow('AI レスポンスの解析に失敗しました');
  });

  it('throws when match_score is out of range', () => {
    const raw = { company_name: 'A', job_title: 'B', match_score: 150, priority: '首选', analysis: 'x' };
    expect(() => parseAnalysisResult(JSON.stringify(raw))).toThrow('match_score が不正');
  });
});
