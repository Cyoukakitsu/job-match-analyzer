'use server';

import { createServerClient } from '@/lib/supabase-server';
import { extractTextFromPdf } from '@/lib/pdf';
import type { Resume } from '@/types';

export async function getResume(): Promise<Resume | null> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('resume')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(1)
    .single();
  return data as Resume | null;
}

export async function saveResumeText(content: string): Promise<void> {
  const supabase = createServerClient();
  const existing = await getResume();

  if (existing) {
    await supabase
      .from('resume')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('id', existing.id);
  } else {
    await supabase.from('resume').insert({ content });
  }
}

export async function saveResumePdf(formData: FormData): Promise<void> {
  const file = formData.get('file') as File;
  if (!file) throw new Error('ファイルが見つかりません');

  const buffer = Buffer.from(await file.arrayBuffer());
  const content = await extractTextFromPdf(buffer);

  const supabase = createServerClient();

  const { data: uploadData } = await supabase.storage
    .from('resumes')
    .upload(`resume-${Date.now()}.pdf`, buffer, { contentType: 'application/pdf', upsert: true });

  const fileUrl = uploadData?.path ?? null;

  const existing = await getResume();
  if (existing) {
    await supabase
      .from('resume')
      .update({ content, file_url: fileUrl, updated_at: new Date().toISOString() })
      .eq('id', existing.id);
  } else {
    await supabase.from('resume').insert({ content, file_url: fileUrl });
  }
}
