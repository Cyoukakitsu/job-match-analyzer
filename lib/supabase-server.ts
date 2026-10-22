import { createClient } from '@supabase/supabase-js';

// サーバー専用クライアント。Server Actions からのみ呼び出す。
// service_role キーは RLS をバイパスするため、絶対に NEXT_PUBLIC_ を付けないこと。
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL または SUPABASE_SERVICE_ROLE_KEY が設定されていません');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
