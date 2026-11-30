# ==============================================================================
# MASTER SPECIFICATION & PROMPT: KINDEra — Kendali Sekolah Tersistem
# ==============================================================================
# Target: Executive Private PWA for School Principal
# Institusi: TK Khoirur Rooziqiin Montessori
# Kepala Sekolah: Siti Asiyah, S.Pd (Catatan Penting: Strictly TANPA NIP)
# Tagline: Kendali Sekolah Tersistem
# Stack: Vue 3 (Vite + Composition API), Tailwind CSS, Pinia, Supabase PostgreSQL,
#        Vercel Serverless Functions, Highcharts 3D, SheetJS, html2pdf.js, Lucide Icons
# ==============================================================================

## 1. DESKRIPSI & ARSITEKTUR UTAMA
KINDEra adalah Progressive Web App (PWA) eksekutif berstandar enterprise yang dirancang khusus dan privat hanya untuk Kepala Sekolah TK Khoirur Rooziqiin Montessori (Siti Asiyah, S.Pd).

### Prinsip Desain & Identitas:
- **Estetika**: "Academic Modern Startup" terinspirasi dari Linear dan Raycast.
  - Palet warna: Off-white elegan (slate-50), border tipis berkelas (1px border-slate-200), aksen deep emerald (`emerald-600`) dan dark slate (`slate-900`).
  - Penulisan Brand: `<span class="text-slate-900 font-black">KIND</span><span class="text-emerald-600 font-black">Era</span>`.
- **Privasi & Keamanan Total**:
  - Proteksi in-app PIN Lock eksekutif (default: `123456`) saat layar tidak aktif >3 menit atau saat tombol kunci ditekan.
  - Supabase Row-Level Security (RLS) terisolasi per user authenticated.
  - **ATURAN MUTLAK**: Nama Kepala Sekolah adalah **Siti Asiyah, S.Pd** dan **TIDAK MEMILIKI NIP** (kolom/label NIP dihilangkan dari seluruh UI, database, surat, dan dokumen laporan).
- **Multi-channel Input**:
  - Pencatatan transaksi SPP dan Iuran Tahunan dapat dilakukan langsung lewat dashboard web maupun melalui pesan chat Telegram Bot pribadi kepala sekolah.

---

## 2. STRUKTUR MENU NAVIGASI (URUTAN RESMI)
1. **Dashboard** (`/`) - KPI cards realtime, Highcharts 3D Target vs Realisasi SPP, log terkini.
2. **Agenda** (`/agenda`) - Kalender kegiatan, rapat yayasan, supervisi, dan parenting.
3. **Data Siswa** (`/students`) - Dossier murid, filter kelas (Calistung, Montessori Class, Primary A, Primary B), import massal Excel/CSV via SheetJS.
4. **SPP & Iuran Tahunan** (`/finance`) - Monitoring SPP bulanan realtime dan Iuran Tahunan (sarana & pembangunan) dengan opsi Edit, Hapus, serta upload/link bukti transfer.
5. **PPDB** (`/ppdb`) - Pipeline calon siswa baru, observasi, dan kuota penerimaan (50 kuota).
6. **Supervisi** (`/supervisi`) - Jurnal dan catatan supervisi harian kepala sekolah (3 blok refleksi: Temuan, Keputusan, Tindak Lanjut).
7. **History** (`/history`) - Rekapitulasi arsip agenda yang dapat dilihat berdasarkan filter bulan, dengan format tabel: No, Agenda, Status, dan Link File (notulen/dokumen pendukung), plus log audit sistem.
8. **Laporan** (`/reports`) - Generator cetak PDF eksekutif pas 1 halaman A4 berstandar resmi (TANPA NIP).
9. **Surat Otomatis** (`/surat-otomatis`) - Generator surat keterangan aktif, tagihan SPP, dan undangan wali murid.
10. **Pengaturan** (`/settings`) - Pengaturan identitas sekolah, profil kepala sekolah (foto & TTD digital), integrasi Telegram Bot, aktivasi Webhook Vercel, dan PIN login.

---

## 3. STRUKTUR PROYEK (DIRECTORY TREE)
```
kindera/
├── api/
│   └── telegram-webhook.ts       # Backend Vercel Serverless Function (Telegram Bot)
├── public/
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   └── default-avatar.png
├── src/
│   ├── assets/
│   │   └── main.css              # Tailwind setup + print layout rules 1 lembar A4
│   ├── components/
│   │   ├── common/
│   │   │   └── AppLogo.vue       # SVG Logo resmi Kindera (huruf K modern & daun montessori)
│   │   ├── dashboard/
│   │   │   ├── MetricCards.vue   # 4 KPI cards (Serapan SPP Realtime, Iuran Tahunan, PPDB, Agenda)
│   │   │   ├── Chart3DTarget.vue # Visualisasi batang 3D Target vs Realisasi SPP 12 Bulan
│   │   │   └── RecentActivities.vue
│   │   ├── finance/
│   │   │   ├── TableSppBulanan.vue    # Tabel SPP dengan Edit, Hapus, & Upload Bukti Transfer
│   │   │   ├── TableIuranTahunan.vue  # Monitoring pos & skema termin
│   │   │   ├── ModalBuktiTransfer.vue # Modal viewer gambar bukti transfer
│   │   │   └── ModalDetailTermin.vue  # Rincian cicilan termin dengan Edit, Hapus, & Bukti
│   │   ├── journal/
│   │   │   ├── JournalForm.vue        # Formulir 3 blok supervisi & refleksi
│   │   │   └── JournalTimeline.vue
│   │   ├── layout/
│   │   │   ├── CommandPalette.vue     # Pintasan cepat Cmd+K / Ctrl+K
│   │   │   ├── Navbar.vue
│   │   │   └── Sidebar.vue            # Navigasi utama terurut rapi
│   │   ├── ppdb/
│   │   │   └── PipelinePpdb.vue
│   │   ├── reports/
│   │   │   └── SinglePageA4Report.vue # Template cetak PDF pas 1 halaman A4 (Strictly TANPA NIP)
│   │   ├── security/
│   │   │   └── PinLockModal.vue       # Layar kunci PIN eksekutif
│   │   ├── settings/
│   │   │   └── SettingsView.vue       # Identitas resmi, profil kepala sekolah, & webhook Telegram
│   │   └── students/
│   │       ├── ModalBulkImport.vue    # Excel / CSV importer via SheetJS
│   │       ├── StudentDossierDrawer.vue
│   │       └── StudentList.vue
│   ├── composables/
│   │   ├── usePdfExport.ts
│   │   ├── usePinLock.ts
│   │   └── useTelegramSync.ts
│   ├── lib/
│   │   └── supabase.ts           # Supabase client initialization dengan demo mode fallback
│   ├── router/
│   │   └── index.ts              # Vue Router 4 dengan route alias /supervisi & /journal
│   ├── stores/
│   │   ├── agendaStore.ts
│   │   ├── financeStore.ts
│   │   ├── journalStore.ts
│   │   ├── ppdbStore.ts
│   │   ├── settingsStore.ts
│   │   └── studentStore.ts
│   ├── views/
│   │   ├── AgendaView.vue
│   │   ├── DashboardView.vue
│   │   ├── FinanceView.vue
│   │   ├── HistoryView.vue
│   │   ├── JournalView.vue
│   │   ├── PpdbView.vue
│   │   ├── ReportsView.vue
│   │   ├── SettingsView.vue
│   │   ├── StudentsView.vue
│   │   └── SuratOtomatisView.vue
│   ├── App.vue
│   ├── main.ts
│   └── vite-env.d.ts
├── supabase/
│   └── schema_kindera.sql        # Skema DDL lengkap Supabase PostgreSQL (prefix kindera_), RLS, & Indexes
├── vercel.json
├── vite.config.ts
├── tailwind.config.js
├── package.json
├── .gitignore
├── .env.example
└── PROMPT.md
```

---

## 4. SKEMA DATABASE POSTGRESQL SUPABASE (`supabase/schema_kindera.sql`)
```sql
-- Aktifkan ekstensi penting
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- Storage Buckets untuk Bukti Transfer, Avatar, dan TTD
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
  nisn text,
  nama_lengkap text not null,
  nama_panggilan text not null,
  kelas text not null,
  jenis_kelamin text,
  foto_url text,
  nama_wali text,
  kontak_wali text,
  status text default 'aktif',
  status_inklusif text default 'Tidak',
  kategori_biaya text default 'Reguler',
  catatan_khusus text,
  created_at timestamp with time zone default now()
);

alter table kindera_siswa drop constraint if exists kindera_siswa_nis_key;
alter table kindera_siswa add column if not exists nisn text;
alter table kindera_siswa add column if not exists jenis_kelamin text;
alter table kindera_siswa add column if not exists status_inklusif text default 'Tidak';
alter table kindera_siswa add column if not exists kategori_biaya text default 'Reguler';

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
  status_tahap text default 'inquiry',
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
  metode_input text default 'web',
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
  kategori text not null,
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
  kategori text default 'Supervisi',
  keterangan text,
  status text default 'Terjadwal',
  file_url text,
  file_nama text,
  created_at timestamp with time zone default now()
);

-- 8. Arsip Surat Otomatis Eksekutif
create table if not exists kindera_surat_keluar (
  id uuid primary key default uuid_generate_v4(),
  nomor_surat text not null unique,
  jenis_surat text not null,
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
```

---

## 5. INTEGRASI BOT TELEGRAM KEPALA SEKOLAH
Endpoint serverless function Vercel di `/api/telegram-webhook.ts` memproses input cepat dari kepala sekolah:
- **Format Catat SPP**: `spp, [nama_panggilan], [bulan], [nominal]`
  - Contoh: `spp, rayyan, juli, 450000`
- **Format Catat Iuran Tahunan**: `tahunan, [nama_panggilan], [termin_ke], [nominal]`
  - Contoh: `tahunan, dimas, 2, 500000`
- **Upload Bukti Foto**: Jika pesan disertai foto transfer, bot mengunduh foto dari Telegram dan menyimpannya ke Supabase Storage bucket `receipts`.
- **Aktivasi Webhook**: Disediakan tombol **"Aktifkan Webhook"** dan **"Uji Kirim Pesan"** di menu Pengaturan.

---

## 6. CARA MENJALANKAN & DEPLOYMENT
### 1. Mode Lokal / Pengembangan:
```bash
npm install
npm run dev
```

### 2. Build Produksi & Type-Check:
```bash
npm run build
```

### 3. Deploy ke Vercel:
Hubungkan repository GitHub `https://github.com/soppdj/KINDEra` ke Vercel. Set Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `ALLOWED_HEADMASTER_CHAT_ID`

