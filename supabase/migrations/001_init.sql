-- resume 表（只存一行，使用固定 id）
create table if not exists resume (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  file_url text,
  updated_at timestamptz not null default now()
);

-- analyses 表（历史记录）
create table if not exists analyses (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  job_title text not null,
  jd_url text,
  jd_text text not null,
  match_score integer not null check (match_score >= 0 and match_score <= 100),
  priority text not null,
  ai_analysis text not null,
  created_at timestamptz not null default now()
);

-- 禁用 RLS（个人工具，无需权限控制）
alter table resume disable row level security;
alter table analyses disable row level security;
