import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;

const looksLikeSupabaseJwt = (value?: string) => Boolean(value && value.startsWith("eyJ"));

export const supabase =
  supabaseUrl && looksLikeSupabaseJwt(supabaseAnonKey)
    ? createClient(supabaseUrl, supabaseAnonKey!, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      })
    : null;

export const supabaseConfigured = Boolean(supabase);
