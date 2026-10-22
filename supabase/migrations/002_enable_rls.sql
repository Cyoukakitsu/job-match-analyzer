-- 001_init.sql で RLS を無効化していたため、anon キー（ブラウザに露出する公開キー）だけで
-- REST API 経由の読み書き・削除が可能な状態だった。
-- RLS を有効化し、policy は作成しない（= anon / authenticated からのアクセスはすべて拒否）。
-- アプリは Server Actions から service_role キーでアクセスするため、RLS の影響を受けない。
--
-- 適用順序：
--   1. Vercel に SUPABASE_SERVICE_ROLE_KEY を設定して、このコミットをデプロイ
--   2. その後でこの migration を実行（先に実行すると旧コードが anon キーで読めなくなる）

alter table resume enable row level security;
alter table analyses enable row level security;

-- 念のため、anon / authenticated ロールからのテーブル権限も外しておく
revoke all on table resume from anon, authenticated;
revoke all on table analyses from anon, authenticated;

-- Storage の resumes バケットは Supabase ダッシュボードで「Public bucket」が OFF になっていることを確認すること。
