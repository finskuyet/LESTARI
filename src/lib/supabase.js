import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Helper autentikasi hybrid:
 * - Jika Supabase terkonfigurasi (.env valid), menggunakan Supabase Auth.
 * - Jika belum, menggunakan Mode Simulasi lokal agar seluruh alur dapat diuji tanpa kredensial palsu.
 */
export async function signInWithSupabase(email, password) {
  if (!supabase) {
    return { mode: 'simulation', user: null, error: null };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { mode: 'supabase', user: data?.user ?? null, error };
}

export async function signUpWithSupabase(email, password, metadata = {}) {
  if (!supabase) {
    return { mode: 'simulation', user: null, error: null };
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  });
  return { mode: 'supabase', user: data?.user ?? null, error };
}

export async function signOutFromSupabase() {
  if (!supabase) return { error: null };
  return supabase.auth.signOut();
}

export async function updateSupabasePassword(newPassword) {
  if (!supabase) return { mode: 'simulation', error: null };
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  return { mode: 'supabase', error };
}

