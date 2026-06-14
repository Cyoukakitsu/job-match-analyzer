'use server';

import { scrapeUrl } from '@/lib/scrape';
import { analyzeMatch } from '@/lib/openrouter';
import { getResume } from '@/actions/resume';
import type { AnalysisResult } from '@/types';

export async function analyzeJob(input: {
  mode: 'url' | 'text';
  value: string;
}): Promise<AnalysisResult> {
  const resume = await getResume();
  if (!resume || !resume.content.trim()) {
    throw new Error('先に履歴書を登録してください（/resume ページ）');
  }

  let jdText: string;
  if (input.mode === 'url') {
    try {
      jdText = await scrapeUrl(input.value);
    } catch {
      throw new Error('URL の取得に失敗しました。テキストを直接貼り付けてください。');
    }
    if (jdText.trim().length < 50) {
      throw new Error('URL から十分なテキストを取得できませんでした。テキストを直接貼り付けてください。');
    }
  } else {
    jdText = input.value.trim();
    if (jdText.length < 50) {
      throw new Error('JD テキストが短すぎます。求人票の内容をもっと貼り付けてください。');
    }
  }

  return analyzeMatch(resume.content, jdText);
}
