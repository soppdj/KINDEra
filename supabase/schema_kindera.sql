-- ==============================================================================
-- KINDEra: Kendali Sekolah Tersistem
-- Database Schema for Supabase PostgreSQL
-- Institusi: TK Khoirur Rooziqiin Montessori
-- Kepala Sekolah: Siti Asiyah, S.Pd (CATATAN: TANPA KOLOM NIP)
-- ==============================================================================

-- Aktifkan ekstensi penting
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- Storage Bucket untuk Bukti Transfer & Tanda Tangan
insert into storage.buckets (id, name, public) 
values 
  ('receipts', 'receipts', true),
  ('avatars', 'avatars', true),
  ('signatures', 'signatures', true)
on conflict (id) do nothing;

-- 1. Pengaturan Lembaga & Profil Kepala Sekolah (TANPA KOLOM NIP)
create table if not exists kindera_settings_sekolah (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade unique,
  nama_sekolah text default 'TK Khoirur Rooziqiin Montessori',
  tagline text default 'Kendali Sekolah Tersistem',
  alamat text default 'Kabupaten Bandung Barat, Jawa Barat',
  telepon text default '0812XXXXXXXX',
  logo_url text,
  nama_kepsek text default 'Siti Asiyah, S.Pd',
  foto_kepsek_url text,
  ttd_digital_url text,
  telegram_chat_id text,
  pin_hash text default '123456',
  updated_at timestamp with time zone default now()
);

-- 2. Data Siswa Aktif
create table if not exists kindera_siswa (
  id uuid primary key default uuid_generate_v4(),
  nis text,
  nama_lengkap text not null,
  nama_panggilan text not null,
  kelas text not null, -- 'Calistung', 'Montessori Class', 'Primary A', 'Primary B'
  foto_url text,
  nama_wali text,
  kontak_wali text,
  status text default 'aktif',
  catatan_khusus text,
  created_at timestamp with time zone default now()
);

-- Migrasi aman jika constraint lama masih ada & pembersihan kelas non-TK / data contoh
alter table kindera_siswa drop constraint if exists kindera_siswa_nis_key;
alter table kindera_siswa drop column if exists nisn;
alter table kindera_siswa drop column if exists jenis_kelamin;
alter table kindera_siswa drop column if exists status_inklusif;
alter table kindera_siswa drop column if exists kategori_biaya;

delete from kindera_siswa
where kelas in ('Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6')
   or nis in ('20260101', '20260102', '20260103', '20260104', '20260105', '20260106')
   or nama_lengkap in (
     'Muhammad Rayyan Al-Fatih',
     'Dimas Satria Wibowo',
     'Aisyah Humaira Putri',
     'Kenzo Arsha Virendra',
     'Zahra Bilqis Maulida',
     'Farhan Nur Hakim'
   );

-- Indeks unik parsial untuk NIS (mengabaikan kosong atau '0' agar siswa tanpa NIS tetap bisa diimpor massal)
create unique index if not exists idx_kindera_siswa_nis_unique
  on kindera_siswa (nis)
  where nis is not null and nis <> '' and nis <> '0';

-- Indeks pencarian instan nama panggilan / lengkap
create index if not exists idx_kindera_siswa_trgm on kindera_siswa using gin (
  nama_lengkap gin_trgm_ops, 
  nama_panggilan gin_trgm_ops
);

-- 3. PPDB & Target Calon Siswa Baru
create table if not exists kindera_calon_siswa_ppdb (
  id uuid primary key default uuid_generate_v4(),
  tahun_ajaran text default '2026/2027',
  nama_calon text not null,
  nama_panggilan text,
  kontak_ortu text,
  status_tahap text default 'inquiry', -- 'inquiry', 'formulir', 'observasi', 'diterima', 'daftar_ulang'
  nominal_biaya_masuk numeric(12,2) default 0,
  nominal_terbayar numeric(12,2) default 0,
  catatan_observasi text,
  created_at timestamp with time zone default now()
);

-- 4. Iuran Bulanan (SPP)
create table if not exists kindera_iuran_bulanan (
  id uuid primary key default uuid_generate_v4(),
  siswa_id uuid references kindera_siswa(id) on delete cascade not null,
  bulan text not null,
  tahun int not null,
  nominal numeric(12,2) not null,
  status text default 'lunas',
  bukti_bayar_url text,
  metode_input text default 'web', -- 'web' | 'telegram'
  created_at timestamp with time zone default now()
);

-- 5. Iuran Tahunan & Termin (Parent-Child)
create table if not exists kindera_iuran_tahunan_pos (
  id uuid primary key default uuid_generate_v4(),
  siswa_id uuid references kindera_siswa(id) on delete cascade not null,
  nama_pos text default 'DSP & Sarana Montessori',
  tahun_ajaran text default '2026/2027',
  target_nominal numeric(12,2) not null,
  created_at timestamp with time zone default now()
);

create table if not exists kindera_iuran_tahunan_termin (
  id uuid primary key default uuid_generate_v4(),
  pos_id uuid references kindera_iuran_tahunan_pos(id) on delete cascade not null,
  termin_ke int not null,
  nominal numeric(12,2) not null,
  tanggal_bayar date default current_date,
  bukti_bayar_url text,
  catatan text,
  created_at timestamp with time zone default now()
);

-- 6. Jurnal Harian & Supervisi Kepala Sekolah
create table if not exists kindera_jurnal_harian (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  tanggal date default current_date,
  kategori text not null, -- 'Manajerial', 'Supervisi Guru / Montessori', 'Kesiswaan', 'Sarpras & APE'
  temuan_lapangan text not null,
  keputusan_tindakan text not null,
  tindak_lanjut_besok text,
  created_at timestamp with time zone default now()
);

-- 7. Agenda Kegiatan Kepala Sekolah
create table if not exists kindera_agenda (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  judul text not null,
  tanggal date default current_date,
  waktu text,
  lokasi text,
  kategori text default 'Supervisi', -- 'Supervisi', 'Rapat', 'Parenting', 'Yayasan', 'Dinas'
  keterangan text,
  status text default 'Terjadwal', -- 'Terjadwal', 'Selesai', 'Dibatalkan'
  file_url text,
  file_nama text,
  created_at timestamp with time zone default now()
);

-- 8. Arsip Surat Otomatis Eksekutif
create table if not exists kindera_surat_keluar (
  id uuid primary key default uuid_generate_v4(),
  nomor_surat text not null unique,
  jenis_surat text not null, -- 'keterangan_aktif', 'tagihan_spp', 'undangan_wali'
  siswa_id uuid references kindera_siswa(id) on delete set null,
  tanggal_surat date default current_date,
  perihal text not null,
  tujuan text not null,
  isi_surat text,
  file_url text,
  created_at timestamp with time zone default now()
);

-- 9. Penegakan Row-Level Security (RLS)
alter table kindera_settings_sekolah enable row level security;
alter table kindera_siswa enable row level security;
alter table kindera_calon_siswa_ppdb enable row level security;
alter table kindera_iuran_bulanan enable row level security;
alter table kindera_iuran_tahunan_pos enable row level security;
alter table kindera_iuran_tahunan_termin enable row level security;
alter table kindera_jurnal_harian enable row level security;
alter table kindera_agenda enable row level security;
alter table kindera_surat_keluar enable row level security;

-- Kebijakan akses single-tenant PWA (diproteksi in-app PIN Lock; mendukung role anon & authenticated)
drop policy if exists "Settings Access" on kindera_settings_sekolah;
create policy "Settings Access" on kindera_settings_sekolah for all using (true) with check (true);
drop policy if exists "Siswa Access" on kindera_siswa;
create policy "Siswa Access" on kindera_siswa for all using (true) with check (true);
drop policy if exists "PPDB Access" on kindera_calon_siswa_ppdb;
create policy "PPDB Access" on kindera_calon_siswa_ppdb for all using (true) with check (true);
drop policy if exists "SPP Access" on kindera_iuran_bulanan;
create policy "SPP Access" on kindera_iuran_bulanan for all using (true) with check (true);
drop policy if exists "Iuran Pos Access" on kindera_iuran_tahunan_pos;
create policy "Iuran Pos Access" on kindera_iuran_tahunan_pos for all using (true) with check (true);
drop policy if exists "Termin Access" on kindera_iuran_tahunan_termin;
create policy "Termin Access" on kindera_iuran_tahunan_termin for all using (true) with check (true);
drop policy if exists "Jurnal Access" on kindera_jurnal_harian;
create policy "Jurnal Access" on kindera_jurnal_harian for all using (true) with check (true);
drop policy if exists "Agenda Access" on kindera_agenda;
create policy "Agenda Access" on kindera_agenda for all using (true) with check (true);
drop policy if exists "Surat Keluar Access" on kindera_surat_keluar;
create policy "Surat Keluar Access" on kindera_surat_keluar for all using (true) with check (true);

truncate table kindera_siswa cascade;
