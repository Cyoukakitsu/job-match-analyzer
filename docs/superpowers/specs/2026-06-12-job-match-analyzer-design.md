# 转职岗位匹配分析工具 — 设计文档

**日期：** 2026-06-12

---

## 1. 目标

构建一个个人网页工具，用于在转职时快速判断某个招聘岗位与自己简历的匹配程度。用户输入招聘信息（URL 或文本），AI 返回匹配分数、优先级建议和分析理由。同时保留历史分析记录供回看。

---

## 2. 功能范围

### 核心功能

- **简历管理**：上传一次简历（PDF 文件或文本），存储到 Supabase，随时可更新
- **岗位分析**：输入招聘页面 URL 或粘贴 JD 文本 → AI 分析匹配度 → 输出结果
- **历史记录**：保存每次分析结果（公司、岗位、匹配分、优先级建议），只读，不追踪投递进度

### 不在范围内

- 投递进度追踪（已投递 / 面接中 / 内定等状态）
- 多用户 / 账号登录系统
- 移动端 App

---

## 3. 技术栈

| 层级     | 技术                                             |
| -------- | ------------------------------------------------ |
| 前端     | Next.js 16（App Router）+ HeroUI + Tailwind CSS  |
| 后端     | Next.js Server Actions（处理 AI 调用、URL 抓取） |
| 数据库   | Supabase（PostgreSQL）                           |
| 文件存储 | Supabase Storage（简历 PDF）                     |
| AI       | OpenRouter API（免费模型，用户自行配置 API Key） |
| 部署     | Vercel（免费额度）                               |

---

## 4. 数据模型

### `resume` 表（单行）

| 字段       | 类型      | 说明                                         |
| ---------- | --------- | -------------------------------------------- |
| id         | uuid      | 主键                                         |
| content    | text      | 简历文本内容（用于 AI prompt）               |
| file_url   | text      | PDF 原文件在 Supabase Storage 的路径（可选） |
| updated_at | timestamp | 最后更新时间                                 |

### `analyses` 表（历史记录）

| 字段         | 类型      | 说明                              |
| ------------ | --------- | --------------------------------- |
| id           | uuid      | 主键                              |
| company_name | text      | 公司名（自动识别或用户填写）      |
| job_title    | text      | 岗位名称（自动识别或用户填写）    |
| jd_url       | text      | 招聘页面 URL（可选）              |
| jd_text      | text      | JD 正文内容                       |
| match_score  | int       | AI 匹配分（0–100）                |
| priority     | text      | 优先级：首选 / 次选 / 备选 / 试试 |
| ai_analysis  | text      | AI 分析理由（2–4 句话）           |
| created_at   | timestamp | 分析时间                          |

---

## 5. 页面结构

### `/` — 分析岗位（主页）

- URL / 文本两种输入方式切换
- 点击「AI 分析」→ Server Action 执行：
  1. 若输入为 URL：抓取页面文本（cheerio）
  2. 从 Supabase 读取简历文本
  3. 构建 prompt，调用 OpenRouter API
  4. 解析返回结果（JSON 格式：score, priority, analysis, company, job_title）
- 展示结果：分数、优先级徽章、分析理由
- 「保存到历史记录」按钮 → 写入 `analyses` 表

### `/history` — 历史记录

- 从 `analyses` 表读取所有记录，按时间倒序
- 每条卡片：公司、岗位、分数、优先级、分析摘要、日期
- 支持删除单条记录

### `/resume` — 我的简历

- 上传 PDF（存 Supabase Storage，同时用 pdf-parse 提取文本存入 `resume.content`）
- 或直接粘贴文本
- 显示当前简历更新时间

### `/settings` — 设置（简单）

- 无独立设置页面；OpenRouter API Key 作为 Vercel 环境变量（`OPENROUTER_API_KEY`）在部署时配置一次

---

## 6. AI Prompt 设计

```
你是一名日本职场求职顾问。请根据以下简历和招聘JD，评估候选人的匹配程度。

【简历】
{resume_text}

【招聘JD】
{jd_text}

请以 JSON 格式返回，不要有任何额外文字：
{
  "company_name": "公司名（从JD中识别）",
  "job_title": "岗位名（从JD中识别）",
  "match_score": 85,
  "priority": "首选",  // 首选(85-100) / 次选(65-84) / 备选(45-64) / 试试(0-44)
  "analysis": "2-4句话的分析理由，说明匹配点和不足之处，给出明确建议。"
}
```

---

## 7. URL 抓取策略

- 使用 `fetch` + `cheerio` 提取页面正文
- 过滤导航、页脚等噪音，只保留正文文本
- 若抓取失败（反爬、需登录等），提示用户切换为「贴文本」模式

---

## 8. 部署方式

1. 代码推送到 GitHub
2. Vercel 连接 GitHub 仓库，自动部署
3. Vercel 环境变量：`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`OPENROUTER_API_KEY`

---

## 9. 优先级建议标准

| 标签    | 分数区间 | 含义                   |
| ------- | -------- | ---------------------- |
| ⭐ 首选 | 85–100   | 高度匹配，强烈推荐投递 |
| 🥈 次选 | 65–84    | 较好匹配，值得投递     |
| 🔖 备选 | 45–64    | 部分匹配，可以尝试     |
| 🎯 试试 | 0–44     | 匹配度低，仅作练习     |
