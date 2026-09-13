# ZeroWaste MBG

Demo web alur ekonomi sirkular maggot BSF: SPPG menyetor limbah organik, Peternak Maggot BSF mengolahnya jadi maggot & pupuk (frass), dan Admin mengawasi serta mengekspor laporan. Lihat `09_VIBE_CODING_BRIEF.md` untuk detail scope dan aturan bisnis.

## Instalasi

```bash
npm install
```

## Setup Database

Butuh satu instance PostgreSQL (lokal via Docker, atau hosted gratis seperti Neon/Supabase — lihat `09_VIBE_CODING_BRIEF.md` §3a).

1. Salin connection string ke `.env`:

   ```
   DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
   ```

2. Jalankan migrasi dan seed data:

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

## Menjalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).
