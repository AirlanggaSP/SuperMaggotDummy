# 09 — Vibe Coding Brief
**ZeroWaste MBG — Web Demo (bukan aplikasi mobile/PWA)**

Dokumen ini adalah **prompt/brief siap pakai** untuk agen coding AI (Claude Code, Cursor, dll.) membangun demo web ZeroWaste MBG. Seluruh isi diturunkan dari dokumen `02`–`05` yang sudah ada — **tidak ada requirement baru**, hanya *scope dipersempit* untuk build cepat (vibe coding), dengan dua perubahan eksplisit dari Founder:

1. **Hasil akhir adalah website biasa** (diakses via browser), bukan PWA/aplikasi mobile — jadi semua hal yang khusus untuk "app" (offline-sync, service worker, Web Push, install-to-homescreen) **didrop**.
2. **Login hanya mockup role-picker** — bukan sistem auth asli (bukan JWT/PIN/bcrypt) — jadi semua hal yang berhubungan dengan auth asli (DECISION-004, DECISION-009, EntityOwnershipGuard) **didrop**, diganti mekanisme yang jauh lebih sederhana.

> **Prinsip dokumen ini:** kalau sesuatu tidak disebut di sini, agen coding **tidak boleh menambahkannya sendiri** — lihat §8 Anti-AI-Slop Checklist.

---

## 1. Apa yang Dibangun

Website 3-role untuk mensimulasikan alur ekonomi sirkular maggot BSF: SPPG menyetor limbah organik → Peternak Maggot BSF mengolahnya jadi maggot & pupuk (frass) → Admin (Kebun Merdesa) mengawasi semua dan mengekspor laporan.

**Bukan** aplikasi produksi dengan auth asli, offline-sync, atau multi-desa — ini demo interaktif untuk menunjukkan alur kerja dan model data V1 apa adanya, mirip gaya prototipe interaktif yang sudah dibuat (lihat `assets/ui-prototype/index.html` — tema putih/profesional), tapi memakai domain model resmi dari `04_DATABASE_AND_API_REFERENCE.md`.

## 2. Scope: Sama vs Disederhanakan

| Aspek | Di dokumen V1 produksi (`02`–`05`) | Di build ini | Kenapa |
|---|---|---|---|
| Roles | SPPG, Peternak Maggot BSF, Admin | **Sama** — 3 role | Sesuai scope V1, Peternak Ayam/Petani tetap V2 |
| Data model | 7 tabel (termasuk `users`, `offline_queue`) | **6 tabel**, tanpa `users` & `offline_queue` | Tidak ada auth asli, tidak ada offline-sync |
| Login | JWT + PIN bcrypt + reset via WA | **Role-picker mockup** — pilih role & entitas, tanpa password | Instruksi eksplisit: login cukup mockup |
| Isolasi data | `EntityOwnershipGuard` di setiap endpoint | Filter sederhana berdasarkan entitas yang dipilih di picker | Tidak ada sesi/token asli untuk dijaga |
| Offline | FIFO queue + last-write-wins | **Tidak ada** — selalu online, submit langsung ke server | Ini website, bukan app; tidak perlu offline |
| Notifikasi | Web Push | **Tidak ada** | Fitur khusus app, di luar scope web biasa |
| Foto setoran | Upload + auto-delete cron 1 bulan | Upload biasa ke folder lokal, **tanpa** cron auto-delete | Auto-delete adalah concern produksi, bukan demo |
| Laporan PDF | Export PDF dari backend | Halaman laporan HTML yang bisa di-print/save-as-PDF dari browser | Satu cara paling sederhana, tanpa library PDF tambahan |
| Business rules (status setoran/batch, validasi distribusi) | — | **Sama persis** — lihat §6 | Ini inti logika produk, tidak boleh disederhanakan |
| Tech stack | NestJS + React terpisah + PostgreSQL | Next.js full-stack + **PostgreSQL** (lihat §3) | Satu aplikasi/proses untuk sisi kode, tapi DB tetap Postgres — sekalian konsisten dengan `04_DATABASE_AND_API_REFERENCE.md` |

## 3. Tech Stack

| Layer | Pilihan | Catatan |
|---|---|---|
| Framework | **Next.js (App Router, TypeScript)** | Satu aplikasi full-stack, tidak perlu backend terpisah |
| Database | **PostgreSQL** via **Prisma** | Sesuai stack produksi di `04_DATABASE_AND_API_REFERENCE.md` — lihat §3a cara menjalankannya secara lokal |
| Data mutation | **Server Actions** | Lebih sedikit boilerplate dibanding buat REST API routes manual — pakai API Route hanya untuk hal yang memang butuh URL (laporan/print, upload file) |
| Styling | **Tailwind CSS** | Satu sistem styling saja, jangan campur dengan CSS Modules/styled-components |
| Komponen UI | Komponen custom seadanya, **boleh** pakai `shadcn/ui` tapi hanya install komponen yang benar-benar dipakai (Button, Input, Select, Card, Table) — jangan `npx shadcn add --all` | Hindari dependency yang tidak dipakai |
| Upload foto | Simpan file ke `public/uploads/` via Server Action, simpan path-nya saja di DB | Tidak perlu S3/cloud storage untuk demo |
| Laporan | Halaman `/admin/laporan` biasa, di-style rapi untuk di-print (`@media print` di Tailwind), tombol "Cetak / Simpan PDF" cukup panggil `window.print()` | Tidak perlu library PDF (`@react-pdf/renderer`, dll.) kecuali agen benar-benar kesulitan styling print |

**Yang secara sadar TIDAK dipakai:** Redux/Zustand (state cukup React state + Server Components), testing framework (di luar scope build ini), ORM lain selain Prisma, UI framework lain selain Tailwind.

### 3a. Menjalankan PostgreSQL Secara Lokal

Karena Postgres bukan file tunggal seperti SQLite, pilih **salah satu** (jangan dua-duanya):

| Opsi | Cara | Kapan dipakai |
|---|---|---|
| **Docker Compose** (disarankan) | Satu service `postgres` di `docker-compose.yml`, `DATABASE_URL` mengarah ke `localhost:5432` | Sudah ada Docker di komputer, mau konsisten dengan `06_DEV_SETUP.md` |
| **Postgres hosted gratis** (Neon/Supabase) | Buat project gratis, salin connection string ke `.env` sebagai `DATABASE_URL` | Tidak mau install apa pun secara lokal |

Jangan buat setup Postgres yang rumit (tidak perlu multiple database, tidak perlu extension di luar `pgcrypto`/default) — satu instance, satu database, itu cukup untuk demo ini.

## 4. Struktur Folder (Next.js App Router)

```
app/
  page.tsx                        # Role picker (mock login) — landing page
  sppg/[sppgId]/page.tsx          # Dashboard SPPG
  peternak/[peternakId]/page.tsx  # Dashboard Peternak Maggot BSF
  admin/page.tsx                  # Dashboard Admin
  admin/laporan/page.tsx          # Halaman laporan (printable)
  api/upload/route.ts             # Upload foto (satu-satunya API Route yang perlu)
lib/
  db.ts                           # Prisma client singleton
  actions/
    setoran.ts                   # Server Actions: buat setoran, update status
    batch.ts                     # Server Actions: buat batch, catat panen
    distribusi.ts                # Server Actions: catat distribusi
    admin.ts                     # Server Actions: buat entitas, pairing
components/
  ui/                             # Komponen dasar (Button, Card, Input, dst.)
  setoran-form.tsx
  setoran-list.tsx
  batch-card.tsx
  panen-form.tsx
  distribusi-form.tsx
  admin-kpi-cards.tsx
  pairing-manager.tsx
prisma/
  schema.prisma
  seed.ts
```

**Aturan:** jangan buat folder `services/`, `repositories/`, `dto/`, `interfaces/`, `utils/helpers/` kalau isinya cuma dipakai sekali. Taruh logic di Server Action-nya langsung kalau sederhana; pisah ke `lib/` hanya kalau dipakai di ≥2 tempat.

## 5. Mock Login — Role Picker

Landing page (`/`) menampilkan 3 kartu role (bukan form login):

```
┌─────────────┐  ┌─────────────────────┐  ┌─────────┐
│    SPPG     │  │  Peternak Maggot BSF │  │  Admin  │
└─────────────┘  └─────────────────────┘  └─────────┘
```

- Klik **SPPG** atau **Peternak Maggot BSF** → tampilkan daftar entitas yang sudah di-seed (misal "SPPG Cikarawang #1", "Peternak Maggot Ade") → klik salah satu → masuk ke dashboard-nya (`/sppg/[id]` atau `/peternak/[id]`).
- Klik **Admin** → langsung masuk ke `/admin` (hanya satu admin, tidak perlu pilih).
- **Tidak ada password, PIN, session, cookie, atau JWT.** ID entitas yang dipilih cukup dibawa lewat URL param (`[sppgId]`, `[peternakId]`) — itu sudah cukup untuk demo satu-user-per-waktu ini.
- Di setiap dashboard, tampilkan nama entitas aktif + tombol "Ganti Role" yang kembali ke `/`.

**Jangan** membuat sistem session/cookie asli, `middleware.ts` untuk auth guard, atau tabel `users` — itu semua untuk auth asli yang sudah sengaja didrop.

## 6. Data Model (Prisma Schema)

Diturunkan langsung dari `04_DATABASE_AND_API_REFERENCE.md` §2 — nama tabel & field **tidak diterjemahkan ke Inggris**, tetap persis seperti dokumentasi (konsistensi tim):

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
```

```prisma
model Sppg {
  id                  String   @id @default(uuid())
  name                String
  location            String?
  contactPerson       String?  @map("contact_person")
  contactPhone        String?  @map("contact_phone")
  active              Boolean  @default(true)
  createdAt           DateTime @default(now()) @map("created_at")
  pairings            Pairing[]
  setoranLimbah       SetoranLimbah[]

  @@map("sppgs")
}

model PeternakMaggot {
  id                  String   @id @default(uuid())
  name                String
  location            String?
  contactPerson       String?  @map("contact_person")
  contactPhone        String?  @map("contact_phone")
  siklusHariDefault   Int      @default(12) @map("siklus_hari_default")
  active              Boolean  @default(true)
  createdAt           DateTime @default(now()) @map("created_at")
  pairings            Pairing[]
  setoranLimbah       SetoranLimbah[]
  batchMaggots        BatchMaggot[]
  distribusi          Distribusi[]

  @@map("peternak_maggots")
}

model Pairing {
  id                String         @id @default(uuid())
  sppgId            String         @map("sppg_id")
  peternakMaggotId  String         @map("peternak_maggot_id")
  active            Boolean        @default(true)
  sppg              Sppg           @relation(fields: [sppgId], references: [id])
  peternakMaggot    PeternakMaggot @relation(fields: [peternakMaggotId], references: [id])

  @@unique([sppgId, peternakMaggotId])
  @@map("pairings")
}

model SetoranLimbah {
  id                String         @id @default(uuid())
  sppgId            String         @map("sppg_id")
  peternakMaggotId  String         @map("peternak_maggot_id")
  jenisLimbah       String         @map("jenis_limbah") // organik_sayuran | organik_nasi | organik_tepung | organik_campuran
  beratKg           Float          @map("berat_kg")
  fotoUrl           String?        @map("foto_url")
  status            String         @default("menunggu") // menunggu | dikonfirmasi | diambil
  createdAt         DateTime       @default(now()) @map("created_at")
  confirmedAt       DateTime?      @map("confirmed_at")
  takenAt           DateTime?      @map("taken_at")
  sppg              Sppg           @relation(fields: [sppgId], references: [id])
  peternakMaggot    PeternakMaggot @relation(fields: [peternakMaggotId], references: [id])
  batchInputs       BatchLimbahInput[]

  @@map("setoran_limbah")
}

model BatchMaggot {
  id                  String   @id @default(uuid())
  peternakMaggotId    String   @map("peternak_maggot_id")
  status              String   @default("mulai") // mulai | aktif | siap_panen | dipanen | gagal
  tanggalMulai        DateTime @map("tanggal_mulai")
  tanggalTargetPanen  DateTime? @map("tanggal_target_panen")
  tanggalPanen        DateTime? @map("tanggal_panen")
  beratMaggotKg       Float?   @map("berat_maggot_kg")
  beratFrassKg        Float?   @map("berat_frass_kg")
  kondisiHasil        String?  @map("kondisi_hasil") // baik | cukup | kurang
  catatan             String?
  createdAt           DateTime @default(now()) @map("created_at")
  peternakMaggot      PeternakMaggot @relation(fields: [peternakMaggotId], references: [id])
  limbahInputs        BatchLimbahInput[]
  distribusi          Distribusi[]

  @@map("batch_maggots")
}

model BatchLimbahInput {
  id                String        @id @default(uuid())
  batchId           String        @map("batch_id")
  setoranLimbahId   String        @map("setoran_limbah_id")
  beratKgDigunakan  Float?        @map("berat_kg_digunakan")
  batch             BatchMaggot   @relation(fields: [batchId], references: [id])
  setoranLimbah     SetoranLimbah @relation(fields: [setoranLimbahId], references: [id])

  @@unique([batchId, setoranLimbahId])
  @@map("batch_limbah_inputs")
}

model Distribusi {
  id                String       @id @default(uuid())
  peternakMaggotId  String       @map("peternak_maggot_id")
  batchId           String?      @map("batch_id")
  penerimaNama      String       @map("penerima_nama")
  penerimaKontak    String?      @map("penerima_kontak")
  penerimaLokasi    String?      @map("penerima_lokasi")
  beratKg           Float        @map("berat_kg")
  nilaiTransaksi    Float?       @map("nilai_transaksi")
  tanggalDistribusi DateTime     @map("tanggal_distribusi")
  createdAt         DateTime     @default(now()) @map("created_at")
  peternakMaggot    PeternakMaggot @relation(fields: [peternakMaggotId], references: [id])
  batch             BatchMaggot?   @relation(fields: [batchId], references: [id])

  @@map("distribusi")
}
```

**Catatan:** tidak ada model `User` dan `OfflineQueue` — sengaja, lihat §2.

### Seed Data (`prisma/seed.ts`)

Pakai data yang **sudah ada** di `04_DATABASE_AND_API_REFERENCE.md` §6 — jangan buat nama random baru:

- Admin: **"Kebun Merdesa Admin"**, Cikarawang
- SPPG: **"SPPG Cikarawang #1"**, kontak Ibu Siti
- Peternak Maggot: **"Peternak Maggot Ade"**, Blok Berkat Cikarawang
- Pairing antara keduanya, `active: true`
- 2–3 contoh `setoranLimbah` dengan status berbeda (`menunggu`, `dikonfirmasi`, `diambil`) supaya UI list tidak kosong saat pertama dibuka
- 1 contoh `batchMaggot` status `aktif` agar halaman Peternak tidak kosong

## 7. Fitur per Halaman

Referensi visual **utama**: `assets/ui-prototype/index.html` — prototipe interaktif restyle bertema putih/profesional (buka langsung di browser, semua tombol berfungsi dengan data contoh). Ini yang jadi acuan pola interaksi, field, dan tema visual (putih, aksen hijau, simpel) untuk build ini.

Referensi historis: `assets/wireframe-reference/` (screenshot prototipe awal founder, tema gelap) — pola alur kerjanya masih relevan, tapi **tema warnanya sudah digantikan** oleh `ui-prototype/index.html`.

### `/sppg/[sppgId]` — Dashboard SPPG
*Rujuk: `assets/ui-prototype/index.html` — layar SPPG (pilih role SPPG di prototipe)*
- Ringkasan: total limbah disetor (all-time), limbah hari ini
- Form "Catat Setoran": jenis limbah (select), berat kg (number), foto (opsional, file input), pilih Peternak Maggot tujuan (dari pairing aktif)
- Riwayat setoran: list dengan status badge (`menunggu` / `dikonfirmasi` / `diambil`)

### `/peternak/[peternakId]` — Dashboard Peternak Maggot BSF
*Rujuk: `assets/ui-prototype/index.html` — layar Peternak Maggot BSF*
- Ringkasan: stok maggot ready, stok frass
- Setoran masuk (status `menunggu`/`dikonfirmasi`): tombol "Terima & Mulai Batch" → pilih 1+ setoran → buat `BatchMaggot` baru, `tanggalTargetPanen` = `tanggalMulai + siklusHariDefault` hari
- Monitoring batch aktif: card per batch (status, umur hari, tombol "Catat Panen" kalau status `siap_panen` atau `aktif`)
- Form "Catat Panen": berat maggot kg, berat frass kg, kondisi hasil → update batch jadi `dipanen`
- Form "Catat Distribusi": nama penerima, kontak, lokasi, berat kg, nilai transaksi (label jelas: "pencatatan saja, bukan transaksi uang nyata")
- Riwayat distribusi

### `/admin` — Dashboard Admin
*Rujuk: `assets/ui-prototype/index.html` — layar Admin*
- KPI cards: total limbah diproses, total batch, total hasil panen, jumlah SPPG aktif
- Kelola entitas: form tambah SPPG baru, form tambah Peternak Maggot baru
- Kelola pairing: buat pairing baru antara SPPG ↔ Peternak Maggot, lihat SPPG yang belum di-pairing (highlight sebagai perhatian)
- Link ke halaman laporan

### `/admin/laporan` — Laporan (Printable)
*Rujuk: `assets/ui-prototype/index.html` — halaman Laporan (tombol "Laporan" di sidebar Admin)*
- Tabel ringkasan: limbah terolah, maggot diproduksi, frass dihasilkan, nilai distribusi
- Di-style rapi untuk print (`@media print`), tombol "Cetak / Simpan PDF" → `window.print()`

## 8. Business Rules (Wajib Diimplementasi, Bukan Opsional)

Diturunkan dari `02_PRODUCT_REQUIREMENTS.md` §10 dan `05_IMPLEMENTATION_GUIDE.md`:

1. Batch **tidak bisa dibuat** tanpa memilih minimal 1 setoran limbah.
2. Setoran yang sudah dipakai di batch → status jadi `diambil`, tidak bisa dipakai di batch lain.
3. Batch hanya bisa dicatat panen kalau `berat_maggot_kg` diisi > 0.
4. `distribusi.berat_kg` tidak boleh melebihi sisa hasil panen batch (total panen − total sudah didistribusikan).
5. Field `nilai_transaksi` di distribusi murni pencatatan — jangan tambahkan logika pembayaran/payment gateway apa pun.
6. SPPG hanya bisa menyetor ke Peternak Maggot yang sudah di-pairing dan `active`.

## 9. Anti-AI-Slop Checklist — Wajib Dipatuhi Agen Coding

Ini bagian terpenting dokumen ini. Sebelum agen coding menganggap sebuah fitur "selesai", cek ulang terhadap daftar ini:

### Larangan Struktural
- ❌ Jangan buat interface/abstract class untuk sesuatu yang hanya punya satu implementasi ("just in case nanti ada implementasi lain").
- ❌ Jangan buat layer `repository`/`service`/`dto` terpisah kalau Server Action + Prisma call langsung sudah cukup jelas dibaca.
- ❌ Jangan generate file/folder kosong "untuk nanti" — kalau belum dipakai, jangan dibuat.
- ❌ Jangan tambah library (state management, validation schema builder, dsb.) yang tidak disebut di §3. Kalau merasa perlu, tulis alasan konkret dulu sebelum install.
- ❌ Jangan buat generic CRUD generator/factory — tulis Server Action spesifik per kebutuhan.

### Larangan Kode
- ❌ Jangan taruh `try/catch` di setiap fungsi "untuk jaga-jaga" — tangani error di boundary yang jelas (dalam Server Action itu sendiri, ditampilkan sebagai pesan ke user; bukan console.log yang dibuang).
- ❌ Jangan tulis komentar yang menjelaskan hal yang sudah jelas dari kode (`// set loading to true`). Komentar hanya untuk **kenapa**, bukan **apa** — misal alasan business rule di §8.
- ❌ Jangan pakai `any` di TypeScript kecuali benar-benar tidak terhindarkan; kalau terpaksa, tulis alasan singkat di sebelahnya.
- ❌ Jangan buat helper function untuk logika yang cuma dipakai sekali dan tidak rumit.
- ❌ Jangan tambahkan fitur di luar §7 (tidak ada fitur "bonus" yang tidak diminta — misal dark mode toggle, search bar global, pagination canggih — kalau tidak disebut, tidak usah dibuat).

### Larangan Konten
- ❌ Jangan pakai data placeholder generik (`"Test SPPG"`, `"Lorem Ipsum"`, `"John Doe"`, `"asdf"`) — pakai nama nyata dari §6 (SPPG Cikarawang #1, Peternak Maggot Ade, dst).
- ❌ Jangan terjemahkan nama field domain ke Inggris (`beratKg` di kode boleh camelCase, tapi label di UI tetap **Bahasa Indonesia** persis seperti di dokumentasi: "Berat Limbah (kg)", "Jenis Limbah", bukan "Waste Weight").
- ❌ Jangan buat README yang panjang/generik hasil template — cukup: cara install (`npm install`), cara siapkan `DATABASE_URL` (Postgres lokal via Docker atau hosted, lihat §3a), cara setup DB (`npx prisma migrate dev && npx prisma db seed`), cara run (`npm run dev`), selesai.

### Kualitas yang Harus Dijaga
- ✅ Satu Server Action = satu tugas yang jelas namanya (`buatSetoran`, `mulaiBatch`, `catatPanen`, `catatDistribusi`).
- ✅ Validasi business rule di §8 harus benar-benar mencegah aksi yang salah (bukan cuma comment `// TODO: validate`).
- ✅ Status/enum (jenis limbah, status setoran, status batch, kondisi hasil) ditulis sebagai konstanta/type union di satu tempat (`lib/constants.ts`), dipakai konsisten di Prisma schema, Server Action, dan UI — jangan ada string literal yang beda-beda ejaannya di tempat berbeda.
- ✅ Kalau ragu antara "bikin lebih canggih" vs "bikin paling sederhana yang jalan" — **pilih yang paling sederhana**, sesuai prinsip `03_SYSTEM_ARCHITECTURE.md`: *"sederhana dulu, tambah kompleks hanya kalau benar-benar dibutuhkan."*

## 10. Definition of Done

Build ini dianggap selesai kalau:

- [ ] Role-picker di `/` berfungsi, bisa pilih SPPG/Peternak Maggot/Admin dan masuk ke dashboard masing-masing
- [ ] SPPG bisa catat setoran (dengan foto opsional) dan lihat riwayatnya
- [ ] Peternak Maggot bisa terima setoran → mulai batch → catat panen → catat distribusi
- [ ] Semua 6 business rule di §8 tercegah dengan benar saat dilanggar (coba input yang salah, harus ditolak dengan pesan jelas)
- [ ] Admin bisa lihat KPI, tambah SPPG/Peternak baru, buat pairing baru
- [ ] Halaman `/admin/laporan` bisa di-print/save-as-PDF dari browser dan datanya benar
- [ ] Seed data jalan (`npx prisma db seed`) dan aplikasi tidak kosong saat pertama dibuka
- [ ] Tidak ada satu pun item di §9 (Anti-AI-Slop Checklist) yang dilanggar

## 11. Referensi

| Kebutuhan | Dokumen |
|---|---|
| Requirement lengkap & business rules | `02_PRODUCT_REQUIREMENTS.md` |
| Prinsip arsitektur "kenapa sederhana" | `03_SYSTEM_ARCHITECTURE.md` §Part B |
| Skema data & referensi API asli (versi produksi) | `04_DATABASE_AND_API_REFERENCE.md` |
| Pola implementasi (state machine, dsb.) | `05_IMPLEMENTATION_GUIDE.md` |
| Referensi visual/wireframe utama (interaktif, tema putih) | `assets/ui-prototype/index.html` |
| Referensi historis (tema gelap, sudah digantikan) | `assets/wireframe-reference/*.png` |

**Dokumen ini adalah brief untuk build demo/vibe-coding — bukan pengganti spesifikasi produksi di `01`–`08`.** Kalau nanti demo ini mau dikembangkan jadi produk V1 sungguhan, kembali ke dokumen `03`/`04` untuk auth asli, offline-sync, dan hal produksi lain yang di sini sengaja didrop.

**Prompt eksekusi siap-pakai untuk brief ini ada di `10_VIBE_CODING_PROMPTS.md`** — 8 langkah berurutan untuk ditempel ke agen coding, bukan satu prompt raksasa.
