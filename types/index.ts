export type Priority = '首选' | '次选' | '备选' | '试试';

export interface Resume {
  id: string;
  content: string;
  file_url: string | null;
  updated_at: string;
}

export interface Analysis {
  id: string;
  company_name: string;
  job_title: string;
  jd_url: string | null;
  jd_text: string;
  match_score: number;
  priority: Priority;
  ai_analysis: string;
  created_at: string;
}

export interface AnalysisResult {
  company_name: string;
  job_title: string;
  match_score: number;
  priority: Priority;
  analysis: string;
}
