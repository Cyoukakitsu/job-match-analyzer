import type { AnalysisResult } from '@/types';

export function buildPrompt(resumeText: string, jdText: string): string {
  return `あなたは日本の転職コンサルタントです。以下の履歴書と求人票を比較して、マッチ度を評価してください。

【履歴書】
${resumeText}

【求人票】
${jdText}

以下の JSON 形式のみで返答してください（余分なテキスト不可）：
{
  "company_name": "求人票から識別した会社名",
  "job_title": "求人票から識別したポジション名",
  "match_score": 85,
  "priority": "首选",
  "analysis": "2〜4文でマッチポイントと不足点を説明し、明確な推薦意見を述べる。"
}

priority の基準：首选(85-100) / 次选(65-84) / 备选(45-64) / 试试(0-44)`;
}

export function parseAnalysisResult(raw: string): AnalysisResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('AI レスポンスの解析に失敗しました');
  }
  const r = parsed as Record<string, unknown>;
  if (typeof r.match_score !== 'number' || r.match_score < 0 || r.match_score > 100) {
    throw new Error('match_score が不正な値です');
  }

  const VALID_PRIORITIES = ['首选', '次选', '备选', '试试'] as const;
  const priority = r.priority as string;
  if (!VALID_PRIORITIES.includes(priority as AnalysisResult['priority'])) {
    throw new Error(`priority が不正な値です: ${priority}`);
  }

  return {
    company_name: String(r.company_name ?? ''),
    job_title: String(r.job_title ?? ''),
    match_score: r.match_score,
    priority: priority as AnalysisResult['priority'],
    analysis: String(r.analysis ?? ''),
  };
}

export async function analyzeMatch(
  resumeText: string,
  jdText: string,
): Promise<AnalysisResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY が設定されていません');

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://job-match-analyzer.vercel.app',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.0-flash-exp:free',
      messages: [{ role: 'user', content: buildPrompt(resumeText, jdText) }],
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenRouter API エラー (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { choices: { message: { content: string } }[] };
  if (!data.choices?.length) {
    throw new Error('OpenRouter API が空のレスポンスを返しました');
  }
  return parseAnalysisResult(data.choices[0].message.content);
}
