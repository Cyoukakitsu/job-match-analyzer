# 转职岗位匹配分析工具 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个个人网页工具，输入招聘 URL 或 JD 文本，AI 对比已存简历输出匹配分数和建议，保存历史分析记录。

**Architecture:** Next.js 16 App Router + Server Actions 在服务端处理 URL 抓取和 OpenRouter AI 调用（API Key 不暴露到浏览器）。Supabase PostgreSQL 存储简历和历史记录，Supabase Storage 存储简历 PDF。前端使用 HeroUI 组件库。

**Tech Stack:** Next.js 16, HeroUI v2, Tailwind CSS, Supabase JS SDK, OpenRouter API, cheerio, pdf-parse, Jest + @testing-library/react

---

## File Map

```
/
├── app/
│   ├── layout.tsx              # Root layout，HeroUI Provider
│   ├── globals.css             # 全局样式
│   ├── page.tsx                # 主页：分析岗位
│   ├── history/
│   │   └── page.tsx            # 历史记录页
│   └── resume/
│       └── page.tsx            # 简历管理页
├── components/
│   ├── Navbar.tsx              # 顶部导航
│   ├── AnalyzeForm.tsx         # 岗位输入表单（URL/文本切换）
│   ├── AnalysisResult.tsx      # AI 分析结果展示
│   ├── HistoryCard.tsx         # 历史记录卡片
│   └── ResumeForm.tsx          # 简历上传/编辑表单
├── lib/
│   ├── scrape.ts               # URL 抓取：extractTextFromHtml + scrapeUrl
│   ├── openrouter.ts           # OpenRouter API：buildPrompt + parseResult + analyzeMatch
│   └── pdf.ts                  # PDF 解析：extractTextFromPdf
├── actions/
│   ├── analyze.ts              # Server Action：分析岗位（抓取+AI）
│   ├── resume.ts               # Server Actions：getResume / saveResume
│   └── history.ts              # Server Actions：saveAnalysis / getAnalyses / deleteAnalysis
├── types/
│   └── index.ts                # 共享 TypeScript 类型
├── supabase/
│   └── migrations/
│       └── 001_init.sql        # 建表 SQL
├── __tests__/
│   ├── lib/
│   │   ├── scrape.test.ts      # extractTextFromHtml 单元测试
│   │   └── openrouter.test.ts  # parseResult 单元测试
│   └── components/             # （预留）
├── .env.local.example
├── jest.config.ts
├── jest.setup.ts
└── next.config.ts
```

---

## Task 1: 项目初始化

**Files:**
- Create: `package.json` (via create-next-app)
- Create: `tailwind.config.ts`
- Create: `.env.local.example`
- Create: `jest.config.ts`
- Create: `jest.setup.ts`

- [ ] **Step 1: 创建 Next.js 项目**

```bash
cd "/Users/zhaojiayi/Desktop/finding work"
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --yes
```

如果提示版本选择，选 16.x（或当前 latest）。完成后确认 `package.json` 中 `next` 版本。

- [ ] **Step 2: 安装依赖**

```bash
npm install @heroui/react framer-motion @supabase/supabase-js @supabase/ssr cheerio pdf-parse
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @types/jest @types/cheerio @types/pdf-parse ts-jest
```

- [ ] **Step 3: 配置 HeroUI — 修改 `tailwind.config.ts`**

```typescript
import type { Config } from 'tailwindcss';
import { heroui } from '@heroui/react';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: { extend: {} },
  plugins: [heroui()],
};

export default config;
```

- [ ] **Step 4: 创建 `jest.config.ts`**

```typescript
import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'node',
  transform: { '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.json' }] },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
};

export default config;
```

- [ ] **Step 5: 创建 `jest.setup.ts`**

```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 6: 创建 `.env.local.example`**

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPENROUTER_API_KEY=sk-or-v1-...
```

复制为 `.env.local` 并填入真实值：
```bash
cp .env.local.example .env.local
```

- [ ] **Step 7: 验证项目能启动**

```bash
npm run dev
```

Expected: 浏览器访问 http://localhost:3000 可以看到 Next.js 默认页面。Ctrl+C 停止。

- [ ] **Step 8: Commit**

```bash
git init
git add .
git commit -m "feat: initialize Next.js 16 project with HeroUI and Supabase"
```

---

## Task 2: TypeScript 类型定义

**Files:**
- Create: `types/index.ts`

- [ ] **Step 1: 创建 `types/index.ts`**

```typescript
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
```

- [ ] **Step 2: 验证类型文件无报错**

```bash
npx tsc --noEmit
```

Expected: 无错误输出。

- [ ] **Step 3: Commit**

```bash
git add types/index.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 3: Supabase 数据库 + 客户端

**Files:**
- Create: `supabase/migrations/001_init.sql`
- Create: `lib/supabase-server.ts`
- Create: `lib/supabase-client.ts`

- [ ] **Step 1: 创建 `supabase/migrations/001_init.sql`**

```sql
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
```

- [ ] **Step 2: 在 Supabase Dashboard 执行 SQL**

打开 Supabase 项目 → SQL Editor → 粘贴上述 SQL → Run。
确认左侧 Table Editor 出现 `resume` 和 `analyses` 两张表。

- [ ] **Step 3: 创建 `lib/supabase-server.ts`（Server Components / Actions 用）**

```typescript
import { createClient } from '@supabase/supabase-js';

export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, key);
}
```

- [ ] **Step 4: 创建 `lib/supabase-client.ts`（Client Components 用）**

```typescript
'use client';
import { createClient } from '@supabase/supabase-js';

let client: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
  }
  return client;
}
```

- [ ] **Step 5: 验证类型无报错**

```bash
npx tsc --noEmit
```

Expected: 无错误。

- [ ] **Step 6: Commit**

```bash
git add supabase/ lib/supabase-server.ts lib/supabase-client.ts
git commit -m "feat: add Supabase schema and client setup"
```

---

## Task 4: URL 抓取器（TDD）

**Files:**
- Create: `lib/scrape.ts`
- Create: `__tests__/lib/scrape.test.ts`

- [ ] **Step 1: 写失败测试 `__tests__/lib/scrape.test.ts`**

```typescript
import { extractTextFromHtml } from '@/lib/scrape';

describe('extractTextFromHtml', () => {
  it('extracts main content and removes nav/footer', () => {
    const html = `
      <html><body>
        <nav>ナビゲーション</nav>
        <main><p>エンジニア募集。React経験3年以上。</p></main>
        <footer>フッター</footer>
      </body></html>
    `;
    const result = extractTextFromHtml(html);
    expect(result).toContain('エンジニア募集');
    expect(result).not.toContain('ナビゲーション');
    expect(result).not.toContain('フッター');
  });

  it('collapses extra whitespace', () => {
    const html = '<html><body><p>Hello   world\n\n  test</p></body></html>';
    const result = extractTextFromHtml(html);
    expect(result).toBe('Hello world test');
  });

  it('strips script and style tags', () => {
    const html = `
      <html><body>
        <script>var x = 1;</script>
        <style>.foo { color: red; }</style>
        <p>Job description content</p>
      </body></html>
    `;
    const result = extractTextFromHtml(html);
    expect(result).not.toContain('var x');
    expect(result).not.toContain('.foo');
    expect(result).toContain('Job description content');
  });

  it('truncates output to 8000 characters', () => {
    const longText = 'a'.repeat(10000);
    const html = `<html><body><p>${longText}</p></body></html>`;
    const result = extractTextFromHtml(html);
    expect(result.length).toBeLessThanOrEqual(8000);
  });
});
```

- [ ] **Step 2: テストが失敗することを確認**

```bash
npx jest __tests__/lib/scrape.test.ts --no-coverage
```

Expected: FAIL — `Cannot find module '@/lib/scrape'`

- [ ] **Step 3: 实现 `lib/scrape.ts`**

```typescript
import * as cheerio from 'cheerio';

export function extractTextFromHtml(html: string): string {
  const $ = cheerio.load(html);
  $('nav, footer, header, script, style, aside, [role="banner"], [role="navigation"]').remove();
  return $('body').text().replace(/\s+/g, ' ').trim().slice(0, 8000);
}

export async function scrapeUrl(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`URL の取得に失敗しました (${res.status})`);
  }
  const html = await res.text();
  return extractTextFromHtml(html);
}
```

- [ ] **Step 4: テストを実行して通ることを確認**

```bash
npx jest __tests__/lib/scrape.test.ts --no-coverage
```

Expected: PASS（4 tests）

- [ ] **Step 5: Commit**

```bash
git add lib/scrape.ts __tests__/lib/scrape.test.ts
git commit -m "feat: add URL scraper with cheerio (TDD)"
```

---

## Task 5: OpenRouter AI クライアント（TDD）

**Files:**
- Create: `lib/openrouter.ts`
- Create: `__tests__/lib/openrouter.test.ts`

- [ ] **Step 1: 写失败测试 `__tests__/lib/openrouter.test.ts`**

```typescript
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
```

- [ ] **Step 2: テストが失敗することを確認**

```bash
npx jest __tests__/lib/openrouter.test.ts --no-coverage
```

Expected: FAIL — `Cannot find module '@/lib/openrouter'`

- [ ] **Step 3: 实现 `lib/openrouter.ts`**

```typescript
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
  return {
    company_name: String(r.company_name ?? ''),
    job_title: String(r.job_title ?? ''),
    match_score: r.match_score,
    priority: r.priority as AnalysisResult['priority'],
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
  return parseAnalysisResult(data.choices[0].message.content);
}
```

- [ ] **Step 4: テストを実行して通ることを確認**

```bash
npx jest __tests__/lib/openrouter.test.ts --no-coverage
```

Expected: PASS（5 tests）

- [ ] **Step 5: Commit**

```bash
git add lib/openrouter.ts __tests__/lib/openrouter.test.ts
git commit -m "feat: add OpenRouter client with prompt builder and result parser (TDD)"
```

---

## Task 6: PDF テキスト抽出

**Files:**
- Create: `lib/pdf.ts`

- [ ] **Step 1: 创建 `lib/pdf.ts`**

```typescript
export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // dynamic import で Next.js のバンドルから除外
  const pdfParse = (await import('pdf-parse')).default;
  const result = await pdfParse(buffer);
  return result.text.replace(/\s+/g, ' ').trim().slice(0, 20000);
}
```

- [ ] **Step 2: `next.config.ts` に pdf-parse を serverExternalPackages に追加**

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-parse'],
};

export default nextConfig;
```

- [ ] **Step 3: 验证类型无报错**

```bash
npx tsc --noEmit
```

Expected: 无错误。

- [ ] **Step 4: Commit**

```bash
git add lib/pdf.ts next.config.ts
git commit -m "feat: add PDF text extraction with pdf-parse"
```

---

## Task 7: Resume Server Actions

**Files:**
- Create: `actions/resume.ts`

- [ ] **Step 1: 创建 `actions/resume.ts`**

```typescript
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

  // Storage にアップロード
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
```

- [ ] **Step 2: Supabase Storage バケットを作成**

Supabase Dashboard → Storage → New Bucket → 名前: `resumes` → Public: OFF → Save。

- [ ] **Step 3: 验证类型无报错**

```bash
npx tsc --noEmit
```

Expected: 無エラー。

- [ ] **Step 4: Commit**

```bash
git add actions/resume.ts
git commit -m "feat: add resume server actions (get/save text/PDF)"
```

---

## Task 8: Analyze Server Action

**Files:**
- Create: `actions/analyze.ts`

- [ ] **Step 1: 创建 `actions/analyze.ts`**

```typescript
'use server';

import { scrapeUrl } from '@/lib/scrape';
import { analyzeMatch } from '@/lib/openrouter';
import { getResume } from '@/actions/resume';
import type { AnalysisResult } from '@/types';

export async function analyzeJob(input: {
  mode: 'url' | 'text';
  value: string;
}): Promise<AnalysisResult> {
  // 1. 簡歴を取得
  const resume = await getResume();
  if (!resume || !resume.content.trim()) {
    throw new Error('先に履歴書を登録してください（/resume ページ）');
  }

  // 2. JD テキストを取得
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

  // 3. AI 分析
  return analyzeMatch(resume.content, jdText);
}
```

- [ ] **Step 2: 验证类型无报错**

```bash
npx tsc --noEmit
```

Expected: 無エラー。

- [ ] **Step 3: Commit**

```bash
git add actions/analyze.ts
git commit -m "feat: add analyze server action (URL scrape + AI match)"
```

---

## Task 9: History Server Actions

**Files:**
- Create: `actions/history.ts`

- [ ] **Step 1: 创建 `actions/history.ts`**

```typescript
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
```

- [ ] **Step 2: 验证类型无报错**

```bash
npx tsc --noEmit
```

Expected: 無エラー。

- [ ] **Step 3: Commit**

```bash
git add actions/history.ts
git commit -m "feat: add history server actions (get/save/delete)"
```

---

## Task 10: Root Layout + Navbar

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Create: `components/Navbar.tsx`

- [ ] **Step 1: 修改 `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 2: 创建 `components/Navbar.tsx`**

```tsx
'use client';

import { Navbar, NavbarBrand, NavbarContent, NavbarItem, Link } from '@heroui/react';
import { usePathname } from 'next/navigation';

export default function AppNavbar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: '🤖 分析岗位' },
    { href: '/history', label: '📋 历史记录' },
    { href: '/resume', label: '📄 我的简历' },
  ];

  return (
    <Navbar isBordered>
      <NavbarBrand>
        <p className="font-bold text-inherit">転職アシスタント</p>
      </NavbarBrand>
      <NavbarContent className="gap-4" justify="center">
        {links.map((link) => (
          <NavbarItem key={link.href} isActive={pathname === link.href}>
            <Link
              href={link.href}
              color={pathname === link.href ? 'primary' : 'foreground'}
            >
              {link.label}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>
    </Navbar>
  );
}
```

- [ ] **Step 3: 修改 `app/layout.tsx`**

```tsx
import type { Metadata } from 'next';
import { HeroUIProvider } from '@heroui/react';
import AppNavbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: '転職アシスタント',
  description: '求人票と履歴書のマッチ度を AI で分析するツール',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background">
        <HeroUIProvider>
          <AppNavbar />
          <main className="max-w-3xl mx-auto px-4 py-8">{children}</main>
        </HeroUIProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: 验证能正常启动**

```bash
npm run dev
```

Expected: http://localhost:3000 能看到带 Navbar 的页面，三个导航链接显示正确。

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx app/globals.css components/Navbar.tsx
git commit -m "feat: add root layout with HeroUI provider and navbar"
```

---

## Task 11: 简历页面 (/resume)

**Files:**
- Create: `components/ResumeForm.tsx`
- Create: `app/resume/page.tsx`

- [ ] **Step 1: 创建 `components/ResumeForm.tsx`**

```tsx
'use client';

import { useState, useTransition } from 'react';
import { Button, Textarea, Card, CardBody, Divider, addToast } from '@heroui/react';
import { saveResumeText, saveResumePdf } from '@/actions/resume';

interface Props {
  initialContent: string;
  updatedAt: string | null;
}

export default function ResumeForm({ initialContent, updatedAt }: Props) {
  const [text, setText] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

  function handleSaveText() {
    startTransition(async () => {
      try {
        await saveResumeText(text);
        addToast({ title: '保存しました', color: 'success' });
      } catch (e) {
        addToast({ title: '保存に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  function handleUploadPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    startTransition(async () => {
      try {
        await saveResumePdf(formData);
        addToast({ title: 'PDF をアップロードしました', color: 'success' });
      } catch (err) {
        addToast({ title: 'アップロードに失敗しました', description: String(err), color: 'danger' });
      }
    });
  }

  return (
    <Card>
      <CardBody className="gap-4">
        {updatedAt && (
          <p className="text-sm text-default-400">
            最終更新: {new Date(updatedAt).toLocaleString('ja-JP')}
          </p>
        )}

        <div>
          <p className="text-sm font-medium mb-2">PDF をアップロード</p>
          <input
            type="file"
            accept=".pdf"
            onChange={handleUploadPdf}
            disabled={isPending}
            className="block w-full text-sm text-default-500"
          />
        </div>

        <Divider />
        <p className="text-sm text-default-400 text-center">または</p>
        <Divider />

        <div>
          <p className="text-sm font-medium mb-2">テキストで貼り付け</p>
          <Textarea
            value={text}
            onValueChange={setText}
            placeholder="履歴書・職務経歴書の内容をここに貼り付けてください..."
            minRows={10}
            disabled={isPending}
          />
        </div>

        <Button
          color="primary"
          onPress={handleSaveText}
          isLoading={isPending}
          isDisabled={!text.trim()}
        >
          テキストを保存
        </Button>
      </CardBody>
    </Card>
  );
}
```

- [ ] **Step 2: 创建 `app/resume/page.tsx`**

```tsx
import { getResume } from '@/actions/resume';
import ResumeForm from '@/components/ResumeForm';

export default async function ResumePage() {
  const resume = await getResume();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">私の履歴書</h1>
        <p className="text-default-500 text-sm mt-1">
          AI 分析時に使用する履歴書を登録してください。一度だけ設定すれば OK です。
        </p>
      </div>
      <ResumeForm
        initialContent={resume?.content ?? ''}
        updatedAt={resume?.updated_at ?? null}
      />
    </div>
  );
}
```

- [ ] **Step 3: 手动测试**

```bash
npm run dev
```

1. 访问 http://localhost:3000/resume
2. 粘贴一段文本，点击「テキストを保存」
3. 刷新页面，确认文本已持久化（显示"最終更新"时间）

- [ ] **Step 4: Commit**

```bash
git add components/ResumeForm.tsx app/resume/page.tsx
git commit -m "feat: add resume page with text paste and PDF upload"
```

---

## Task 12: 分析结果组件 + 主页

**Files:**
- Create: `components/AnalysisResult.tsx`
- Create: `components/AnalyzeForm.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: 创建 `components/AnalysisResult.tsx`**

```tsx
'use client';

import { Card, CardBody, CardHeader, Button, Chip, addToast } from '@heroui/react';
import { useTransition } from 'react';
import { saveAnalysis } from '@/actions/history';
import type { AnalysisResult } from '@/types';

const PRIORITY_COLOR = {
  首选: 'success',
  次选: 'warning',
  备选: 'secondary',
  试试: 'default',
} as const;

const PRIORITY_ICON = { 首选: '⭐', 次选: '🥈', 备选: '🔖', 试试: '🎯' } as const;

interface Props {
  result: AnalysisResult;
  jdText: string;
  jdUrl?: string;
}

export default function AnalysisResultCard({ result, jdText, jdUrl }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      try {
        await saveAnalysis(result, jdText, jdUrl);
        addToast({ title: '履歴に保存しました', color: 'success' });
      } catch (e) {
        addToast({ title: '保存に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  return (
    <Card className="border-l-4" style={{ borderLeftColor: result.match_score >= 85 ? '#22c55e' : result.match_score >= 65 ? '#f59e0b' : '#94a3b8' }}>
      <CardHeader className="flex justify-between items-start">
        <div>
          <p className="font-bold text-lg">{result.company_name}</p>
          <p className="text-default-500 text-sm">{result.job_title}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-extrabold text-primary">{result.match_score}<span className="text-sm font-normal">点</span></p>
          <Chip color={PRIORITY_COLOR[result.priority]} size="sm" variant="flat">
            {PRIORITY_ICON[result.priority]} {result.priority}
          </Chip>
        </div>
      </CardHeader>
      <CardBody className="gap-3">
        <p className="text-sm text-default-700 bg-default-50 p-3 rounded-lg leading-relaxed">
          {result.analysis}
        </p>
        <Button
          color="success"
          variant="bordered"
          size="sm"
          onPress={handleSave}
          isLoading={isPending}
        >
          履歴に保存
        </Button>
      </CardBody>
    </Card>
  );
}
```

- [ ] **Step 2: 创建 `components/AnalyzeForm.tsx`**

```tsx
'use client';

import { useState, useTransition } from 'react';
import { Button, Textarea, Input, Tabs, Tab, addToast } from '@heroui/react';
import { analyzeJob } from '@/actions/analyze';
import AnalysisResultCard from '@/components/AnalysisResult';
import type { AnalysisResult } from '@/types';

export default function AnalyzeForm() {
  const [mode, setMode] = useState<'url' | 'text'>('url');
  const [urlValue, setUrlValue] = useState('');
  const [textValue, setTextValue] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [jdText, setJdText] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleAnalyze() {
    const value = mode === 'url' ? urlValue : textValue;
    startTransition(async () => {
      try {
        const res = await analyzeJob({ mode, value });
        setResult(res);
        setJdText(value);
      } catch (e) {
        addToast({ title: '分析に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  const canSubmit = mode === 'url' ? urlValue.trim().startsWith('http') : textValue.trim().length >= 50;

  return (
    <div className="space-y-6">
      <Tabs selectedKey={mode} onSelectionChange={(k) => setMode(k as 'url' | 'text')}>
        <Tab key="url" title="🔗 URL を貼る">
          <Input
            value={urlValue}
            onValueChange={setUrlValue}
            placeholder="https://recruit.example.co.jp/jobs/12345"
            type="url"
            className="mt-2"
          />
        </Tab>
        <Tab key="text" title="📝 テキストを貼る">
          <Textarea
            value={textValue}
            onValueChange={setTextValue}
            placeholder="求人票のテキストをここに貼り付けてください..."
            minRows={6}
            className="mt-2"
          />
        </Tab>
      </Tabs>

      <Button
        color="primary"
        size="lg"
        className="w-full"
        onPress={handleAnalyze}
        isLoading={isPending}
        isDisabled={!canSubmit}
      >
        🤖 AI でマッチ度を分析
      </Button>

      {isPending && (
        <p className="text-center text-default-400 text-sm animate-pulse">
          AI が分析中です。少々お待ちください...
        </p>
      )}

      {result && !isPending && (
        <AnalysisResultCard
          result={result}
          jdText={jdText}
          jdUrl={mode === 'url' ? urlValue : undefined}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 3: 修改 `app/page.tsx`**

```tsx
import AnalyzeForm from '@/components/AnalyzeForm';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">求人票を分析する</h1>
        <p className="text-default-500 text-sm mt-1">
          URL またはテキストを貼り付けると、AI が履歴書とのマッチ度を評価します。
        </p>
      </div>
      <AnalyzeForm />
    </div>
  );
}
```

- [ ] **Step 4: 手动端到端测试**

```bash
npm run dev
```

1. 先访问 http://localhost:3000/resume，保存一段简历文本
2. 访问 http://localhost:3000，切换 URL/文本模式
3. 贴入一段 JD 文本（50字以上），点击分析
4. 确认结果卡片显示公司名、匹配分、优先级、分析理由
5. 点击「履歴に保存」，确认 Toast 提示成功

- [ ] **Step 5: Commit**

```bash
git add components/AnalysisResult.tsx components/AnalyzeForm.tsx app/page.tsx
git commit -m "feat: add main analyze page with form and result card"
```

---

## Task 13: 历史记录页面

**Files:**
- Create: `components/HistoryCard.tsx`
- Create: `app/history/page.tsx`

- [ ] **Step 1: 创建 `components/HistoryCard.tsx`**

```tsx
'use client';

import { Card, CardBody, Chip, Button, addToast } from '@heroui/react';
import { useTransition } from 'react';
import { deleteAnalysis } from '@/actions/history';
import type { Analysis } from '@/types';

const PRIORITY_COLOR = {
  首选: 'success',
  次选: 'warning',
  备选: 'secondary',
  试试: 'default',
} as const;

const PRIORITY_ICON = { 首选: '⭐', 次选: '🥈', 备选: '🔖', 试试: '🎯' } as const;

const BORDER_COLOR = {
  首选: '#22c55e',
  次选: '#f59e0b',
  备选: '#a78bfa',
  试试: '#94a3b8',
} as const;

interface Props {
  analysis: Analysis;
  onDeleted: (id: string) => void;
}

export default function HistoryCard({ analysis, onDeleted }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm(`「${analysis.company_name}」の記録を削除しますか？`)) return;
    startTransition(async () => {
      try {
        await deleteAnalysis(analysis.id);
        onDeleted(analysis.id);
        addToast({ title: '削除しました', color: 'default' });
      } catch (e) {
        addToast({ title: '削除に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  return (
    <Card
      className="border-l-4"
      style={{ borderLeftColor: BORDER_COLOR[analysis.priority] }}
    >
      <CardBody className="flex flex-row items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{analysis.company_name}</p>
          <p className="text-sm text-default-500 truncate">{analysis.job_title}</p>
          <p className="text-xs text-default-400 mt-1 line-clamp-2">{analysis.ai_analysis}</p>
        </div>
        <div className="text-right shrink-0 space-y-1">
          <p className="text-2xl font-bold text-primary">{analysis.match_score}<span className="text-xs font-normal">点</span></p>
          <Chip color={PRIORITY_COLOR[analysis.priority]} size="sm" variant="flat">
            {PRIORITY_ICON[analysis.priority]} {analysis.priority}
          </Chip>
          <p className="text-xs text-default-400">
            {new Date(analysis.created_at).toLocaleDateString('ja-JP')}
          </p>
          <Button
            size="sm"
            variant="light"
            color="danger"
            onPress={handleDelete}
            isLoading={isPending}
          >
            削除
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
```

- [ ] **Step 2: 创建 `app/history/page.tsx`**

```tsx
'use client';

import { useEffect, useState } from 'react';
import { getAnalyses } from '@/actions/history';
import HistoryCard from '@/components/HistoryCard';
import type { Analysis } from '@/types';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAnalyses().then((data) => {
      setAnalyses(data);
      setIsLoading(false);
    });
  }, []);

  function handleDeleted(id: string) {
    setAnalyses((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">分析履歴</h1>
        <p className="text-default-500 text-sm mt-1">
          過去に分析した求人票の結果一覧です。
        </p>
      </div>

      {isLoading && <p className="text-default-400 text-center py-8">読み込み中...</p>}

      {!isLoading && analyses.length === 0 && (
        <p className="text-default-400 text-center py-8">
          まだ分析記録がありません。トップページから求人票を分析してみましょう。
        </p>
      )}

      <div className="space-y-3">
        {analyses.map((a) => (
          <HistoryCard key={a.id} analysis={a} onDeleted={handleDeleted} />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 手动测试**

```bash
npm run dev
```

1. 先在主页分析一个岗位并保存到历史
2. 访问 http://localhost:3000/history
3. 确认历史卡片显示公司名、岗位、分数、优先级、分析摘要
4. 点击删除，确认 confirm 弹窗，确认后卡片消失

- [ ] **Step 4: 全量测试**

```bash
npx jest --no-coverage
```

Expected: 全部测试 PASS。

- [ ] **Step 5: Commit**

```bash
git add components/HistoryCard.tsx app/history/page.tsx
git commit -m "feat: add history page with delete support"
```

---

## Task 14: 部署到 Vercel

**Files:**
- Create: `.gitignore`（确认 `.env.local` 在其中）

- [ ] **Step 1: 确认 `.gitignore` 包含敏感文件**

```bash
grep -n ".env.local" .gitignore
```

Expected: 输出包含 `.env.local` 的行。如果没有，添加：
```
.env.local
.env*.local
```

- [ ] **Step 2: 推送到 GitHub**

在 GitHub 创建新仓库（例如 `job-match-analyzer`），然后：
```bash
git remote add origin https://github.com/YOUR_USERNAME/job-match-analyzer.git
git push -u origin main
```

- [ ] **Step 3: 连接 Vercel**

1. 访问 https://vercel.com → Add New Project
2. 选择 GitHub 仓库 `job-match-analyzer`
3. Framework Preset 自动识别为 Next.js，直接 Deploy
4. 部署完成前先设置环境变量（下一步）

- [ ] **Step 4: 设置 Vercel 环境变量**

在 Vercel Project → Settings → Environment Variables 添加：

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | 你的 Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 你的 Supabase anon key |
| `OPENROUTER_API_KEY` | `sk-or-v1-...` |

- [ ] **Step 5: 触发重新部署并验证**

环境变量设置后，在 Vercel → Deployments → 点击最新 deployment → Redeploy。

访问 Vercel 分配的域名，执行完整流程：简历上传 → 分析岗位 → 查看历史记录。

- [ ] **Step 6: 最终 Commit**

```bash
git add .
git commit -m "chore: finalize deployment configuration"
git push
```

---

## 快速参考：分数与优先级

| 标签 | 分数 | 颜色 |
|------|------|------|
| ⭐ 首选 | 85–100 | 绿色 |
| 🥈 次选 | 65–84 | 黄色 |
| 🔖 备选 | 45–64 | 紫色 |
| 🎯 试试 | 0–44 | 灰色 |
