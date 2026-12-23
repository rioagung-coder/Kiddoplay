-- Kiddo Play — Skema Database Supabase untuk Akses Pembeli (PIN unik per WhatsApp)
-- Jalankan SQL ini di: Supabase Dashboard -> SQL Editor -> New query -> Run

create table if not exists public.kiddoplay_buyers (
  whatsapp text primary key,
  name text not null default '',
  source text not null default 'meta_ads'
    check (source in ('meta_ads', 'instagram_organic', 'manual', 'webhook')),
  status text not null default 'active'
    check (status in ('active', 'blocked')),
  pin_salt text not null,
  pin_hash text not null,
  note text not null default '',
  is_pin_custom_changed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz null,
  login_count integer not null default 0
);

create index if not exists idx_kiddoplay_buyers_created_at
  on public.kiddoplay_buyers (created_at desc);

create index if not exists idx_kiddoplay_buyers_source
  on public.kiddoplay_buyers (source);

create index if not exists idx_kiddoplay_buyers_status
  on public.kiddoplay_buyers (status);

-- Kunci keamanan: aktifkan Row Level Security (RLS) TANPA policy publik.
-- Artinya tidak ada akses langsung dari browser/anon key.
-- Hanya backend server Kiddo Play (memakai SUPABASE_SECRET_KEY / service_role) yang bisa membaca & menulis tabel ini.
alter table public.kiddoplay_buyers enable row level security;

revoke all on table public.kiddoplay_buyers from anon, authenticated;
grant select, insert, update, delete on table public.kiddoplay_buyers to service_role;
