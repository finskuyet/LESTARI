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

function withTimeout(promise, ms, timeoutMessage) {
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

/**
 * Helper autentikasi hybrid:
 * - Jika Supabase terkonfigurasi (.env valid), menggunakan Supabase Auth dengan batas waktu 8 detik.
 * - Jika belum, menggunakan Mode Simulasi lokal agar seluruh alur dapat diuji tanpa kredensial palsu.
 */
export async function signInWithSupabase(email, password) {
  if (!supabase) {
    return { mode: 'simulation', user: null, error: null };
  }
  try {
    const { data, error } = await withTimeout(
      supabase.auth.signInWithPassword({
        email,
        password,
      }),
      8000,
      'Koneksi ke server Supabase terlalu lama (timeout). Periksa internet atau coba klik Masuk lagi.'
    );
    return { mode: 'supabase', user: data?.user ?? null, error };
  } catch (err) {
    return { mode: 'supabase', user: null, error: err };
  }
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

/**
 * Mendaftarkan akun baru ke Supabase Auth menggunakan client terpisah (persistSession: false)
 * agar sesi login Admin/Bidan yang sedang aktif tidak terganti saat membuat akun Ibu/Kader.
 */
export async function registerUserInSupabase(email, password, metadata = {}) {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return { mode: 'simulation', user: null, error: null };
  }
  try {
    const ephemeralClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    const { data, error } = await ephemeralClient.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
    return { mode: 'supabase', user: data?.user ?? null, error };
  } catch (err) {
    return { mode: 'supabase', user: null, error: err };
  }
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

