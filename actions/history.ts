'use server';

import { createServerClient } from '@/lib/supabase-server';
import type { Analysis, AnalysisResult } from '@/types';

export async function getAnalyses(): Promise<Analysis[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('analyses')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Analysis[];
}

export async function saveAnalysis(
  result: AnalysisResult,
  jdText: string,
  jdUrl?: string,
): Promise<void> {
  const supabase = createServerClient();
  await supabase.from('analyses').insert({
    company_name: result.company_name,
    job_title: result.job_title,
    jd_url: jdUrl ?? null,
    jd_text: jdText,
    match_score: result.match_score,
    priority: result.priority,
    ai_analysis: result.analysis,
  });
}

export async function deleteAnalysis(id: string): Promise<void> {
  const supabase = createServerClient();
  await supabase.from('analyses').delete().eq('id', id);
}
