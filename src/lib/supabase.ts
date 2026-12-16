import { SupabaseClient, createClient } from '@supabase/supabase-js';

export const SUPABASE_PORTFOLIO_TABLE = 'portfolio_config';
export const SUPABASE_PORTFOLIO_ROW_ID = 'main';
export const SUPABASE_INQUIRIES_TABLE = 'inquiries';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

let cachedClient: SupabaseClient | null = null;

export function isSupabaseEnabled(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseEnabled()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
