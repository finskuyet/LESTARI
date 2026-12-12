-- ============================================================================
-- LESTARI — Skema Database PostgreSQL & Row Level Security (Supabase)
-- Sistem Pintar Layanan Elektronik Pemantauan Stunting Terintegrasi
-- Posyandu Lestari, Desa Ngadijayan, Kecamatan Kartasura
-- ============================================================================

-- 1. Enum Role & Status (aman dijalankan ulang / idempotent)
do $$ begin
  create type public.user_role as enum ('admin', 'bidan', 'kader', 'ibu');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.measurement_source as enum ('iot_posyandu', 'manual_posyandu', 'web_cv_rumah');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.validation_status as enum ('menunggu_validasi', 'sudah_divalidasi', 'minta_ukur_ulang', 'ditolak');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.monitoring_status as enum ('Normal', 'Perlu Pemantauan', 'Perlu Tindak Lanjut');
exception when duplicate_object then null; end $$;

-- 2. Tabel Profil Pengguna (terhubung ke auth.users Supabase)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  role public.user_role not null default 'ibu',
  phone_wa text,
  posyandu_name text default 'Posyandu Lestari Ngadijayan',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabel Data Balita
create table if not exists public.children (
  id text primary key, -- contoh: LST-0001
  full_name text not null,
  nik_child text,
  birth_date date not null,
  gender text not null check (gender in ('Perempuan', 'Laki-laki')),
  birth_weight_kg numeric(4,2),
  birth_length_cm numeric(5,2),
  mother_id uuid references public.profiles(id) on delete set null,
  mother_name text not null,
  mother_wa text not null,
  address text not null,
  photo_url text,
  monitoring_status public.monitoring_status not null default 'Normal',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Tabel Kartu KMS Pintar (NFC / QR hanya menyimpan token unik)
create table if not exists public.kms_cards (
  id uuid primary key default gen_random_uuid(),
  card_token text unique not null, -- contoh: KMS-NGD-001
  nfc_uid text unique,
  child_id text references public.children(id) on delete set null,
  is_active boolean not null default true,
  issued_at timestamptz not null default now(),
  deactivated_at timestamptz
);

-- 5. Tabel Pengukuran Antropometri (IoT / Manual / Web-CV)
create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(),
  child_id text not null references public.children(id) on delete cascade,
  measured_at timestamptz not null default now(),
  age_months integer not null,
  weight_kg numeric(5,2),
  height_cm numeric(5,2),
  head_circumference_cm numeric(5,2),
  waist_circumference_cm numeric(5,2),
  vaccine_status text not null default 'Belum' check (vaccine_status in ('Sudah', 'Belum')),
  vaccine_notes text,
  source public.measurement_source not null,
  is_pre_screening boolean not null default false,
  z_bb_u numeric(5,2),
  z_tb_u numeric(5,2),
  z_bb_tb numeric(5,2),
  category_bb_u text,
  category_tb_u text,
  category_bb_tb text,
  validation_status public.validation_status not null default 'menunggu_validasi',
  examiner_id uuid references public.profiles(id) on delete set null,
  validated_by uuid references public.profiles(id) on delete set null,
  validated_at timestamptz,
  officer_notes text,
  edit_reason text,
  created_at timestamptz not null default now()
);

-- 6. Tabel Jadwal Posyandu
create table if not exists public.posyandu_schedules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  schedule_date date not null,
  time_range text not null,
  location text not null,
  reminder_date timestamptz,
  created_at timestamptz not null default now()
);

-- 7. Tabel Referensi Harga Bahan MPASI Lokal (Dikelola Admin)
create table if not exists public.mpasi_ingredients (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  category text not null,
  unit text not null,
  estimated_price_idr integer not null,
  market_region text not null default 'Pasar Kartasura',
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

-- 8. Tabel Riwayat Pesan WhatsApp Pribadi
create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  recipient_profile_id uuid references public.profiles(id),
  recipient_wa text not null,
  child_id text references public.children(id),
  message_type text not null check (message_type in ('hasil_validasi', 'pengingat_jadwal', 'edukasi_umum', 'bot_reply')),
  content text not null,
  delivery_status text not null default 'terkirim' check (delivery_status in ('antrean', 'terkirim', 'gagal')),
  sent_at timestamptz not null default now()
);

-- 9. Tabel Monitoring Perangkat IoT
create table if not exists public.iot_devices (
  device_code text primary key, -- contoh: ESP32-NGD-01
  location text not null,
  wifi_ssid text,
  battery_percent integer,
  status text not null default 'offline',
  last_sync_at timestamptz
);

-- 10. Tabel Log Aktivitas Keamanan & Audit
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  actor_name text not null,
  activity text not null,
  description text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Privasi Data Anak
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.kms_cards enable row level security;
alter table public.measurements enable row level security;
alter table public.posyandu_schedules enable row level security;
alter table public.mpasi_ingredients enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.iot_devices enable row level security;
alter table public.activity_logs enable row level security;

-- Helper: cek role pengguna saat ini
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Ibu hanya dapat melihat profil sendiri; Petugas/Admin dapat melihat sesuai kewenangan
drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy" on public.profiles
for select using (
  id = auth.uid() or public.current_user_role() in ('admin', 'bidan', 'kader')
);

-- Bidan & Admin dapat menonaktifkan/mengubah status profil non-admin dan menghapus pengguna yang tidak aktif
drop policy if exists "profiles_update_bidan_admin" on public.profiles;
create policy "profiles_update_bidan_admin" on public.profiles
for update using (
  (public.current_user_role() = 'admin')
  or (public.current_user_role() = 'bidan' and role <> 'admin')
);

drop policy if exists "profiles_delete_inactive_bidan_admin" on public.profiles;
create policy "profiles_delete_inactive_bidan_admin" on public.profiles
for delete using (
  is_active = false
  and role <> 'admin'
  and public.current_user_role() in ('admin', 'bidan')
);

-- Ibu hanya dapat melihat anak yang terhubung dengan akunnya
drop policy if exists "children_select_policy" on public.children;
create policy "children_select_policy" on public.children
for select using (
  mother_id = auth.uid() or public.current_user_role() in ('admin', 'bidan', 'kader')
);

drop policy if exists "children_write_petugas_admin" on public.children;
create policy "children_write_petugas_admin" on public.children
for all using (
  public.current_user_role() in ('admin', 'bidan', 'kader')
);

-- Ibu hanya melihat hasil pengukuran anak sendiri yang sudah divalidasi (atau pre-screening miliknya)
drop policy if exists "measurements_select_policy" on public.measurements;
create policy "measurements_select_policy" on public.measurements
for select using (
  public.current_user_role() in ('admin', 'bidan', 'kader')
  or exists (
    select 1 from public.children c
    where c.id = measurements.child_id
      and c.mother_id = auth.uid()
      and (measurements.validation_status = 'sudah_divalidasi' or measurements.is_pre_screening = true)
  )
);

drop policy if exists "measurements_insert_policy" on public.measurements;
create policy "measurements_insert_policy" on public.measurements
for insert with check (
  public.current_user_role() in ('admin', 'bidan', 'kader')
  or (
    is_pre_screening = true
    and exists (
      select 1 from public.children c
      where c.id = measurements.child_id and c.mother_id = auth.uid()
    )
  )
);

-- Hanya Bidan dan Admin yang dapat memvalidasi / mengubah status validasi
drop policy if exists "measurements_update_validator" on public.measurements;
create policy "measurements_update_validator" on public.measurements
for update using (
  public.current_user_role() in ('admin', 'bidan')
);

-- Jadwal Posyandu & Harga Bahan MPASI: semua user login dapat membaca, hanya Petugas/Admin yang dapat mengubah
drop policy if exists "schedules_select_all" on public.posyandu_schedules;
create policy "schedules_select_all" on public.posyandu_schedules
for select to authenticated using (true);

drop policy if exists "schedules_write_petugas_admin" on public.posyandu_schedules;
create policy "schedules_write_petugas_admin" on public.posyandu_schedules
for all using (public.current_user_role() in ('admin', 'bidan', 'kader'));

drop policy if exists "mpasi_select_all" on public.mpasi_ingredients;
create policy "mpasi_select_all" on public.mpasi_ingredients
for select to authenticated using (true);

drop policy if exists "mpasi_write_admin" on public.mpasi_ingredients;
create policy "mpasi_write_admin" on public.mpasi_ingredients
for all using (public.current_user_role() in ('admin', 'bidan'));

-- Perangkat IoT, Kartu KMS, WhatsApp & Log: khusus Petugas/Admin (Ibu hanya pesan WA miliknya)
drop policy if exists "iot_petugas_admin" on public.iot_devices;
create policy "iot_petugas_admin" on public.iot_devices
for all using (public.current_user_role() in ('admin', 'bidan', 'kader'));

drop policy if exists "kms_cards_petugas_admin" on public.kms_cards;
create policy "kms_cards_petugas_admin" on public.kms_cards
for all using (public.current_user_role() in ('admin', 'bidan', 'kader'));

drop policy if exists "wa_messages_select_policy" on public.whatsapp_messages;
create policy "wa_messages_select_policy" on public.whatsapp_messages
for select using (
  recipient_profile_id = auth.uid() or public.current_user_role() in ('admin', 'bidan', 'kader')
);

drop policy if exists "wa_messages_write_petugas_admin" on public.whatsapp_messages;
create policy "wa_messages_write_petugas_admin" on public.whatsapp_messages
for insert with check (public.current_user_role() in ('admin', 'bidan', 'kader'));

drop policy if exists "activity_logs_petugas_admin" on public.activity_logs;
create policy "activity_logs_petugas_admin" on public.activity_logs
for all using (public.current_user_role() in ('admin', 'bidan', 'kader'));

-- ============================================================================
-- REALTIME SYNC ANTAR-DEVICE (Supabase Realtime Publication)
-- ============================================================================

-- Tabel snapshot live opsional agar perangkat baru langsung memuat kondisi terbaru
create table if not exists public.lestari_live_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.lestari_live_state enable row level security;

drop policy if exists "live_state_authenticated_read" on public.lestari_live_state;
drop policy if exists "live_state_sync_read" on public.lestari_live_state;
create policy "live_state_sync_read" on public.lestari_live_state
for select to anon, authenticated using (true);

drop policy if exists "live_state_authenticated_write" on public.lestari_live_state;
drop policy if exists "live_state_sync_write" on public.lestari_live_state;
create policy "live_state_sync_write" on public.lestari_live_state
for all to anon, authenticated using (true) with check (true);

-- Aktifkan publikasi Supabase Realtime untuk setiap tabel inti secara individual
do $$ begin alter publication supabase_realtime add table public.children; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.measurements; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.posyandu_schedules; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.mpasi_ingredients; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.whatsapp_messages; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.activity_logs; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.lestari_live_state; exception when duplicate_object then null; end $$;

