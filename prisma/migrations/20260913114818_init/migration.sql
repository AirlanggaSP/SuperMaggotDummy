-- CreateTable
CREATE TABLE "sppgs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "contact_person" TEXT,
    "contact_phone" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sppgs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peternak_maggots" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "contact_person" TEXT,
    "contact_phone" TEXT,
    "siklus_hari_default" INTEGER NOT NULL DEFAULT 12,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "peternak_maggots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pairings" (
    "id" TEXT NOT NULL,
    "sppg_id" TEXT NOT NULL,
    "peternak_maggot_id" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "pairings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "setoran_limbah" (
    "id" TEXT NOT NULL,
    "sppg_id" TEXT NOT NULL,
    "peternak_maggot_id" TEXT NOT NULL,
    "jenis_limbah" TEXT NOT NULL,
    "berat_kg" DOUBLE PRECISION NOT NULL,
    "foto_url" TEXT,
    "status" TEXT NOT NULL DEFAULT 'menunggu',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmed_at" TIMESTAMP(3),
    "taken_at" TIMESTAMP(3),

    CONSTRAINT "setoran_limbah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "batch_maggots" (
    "id" TEXT NOT NULL,
    "peternak_maggot_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'mulai',
    "tanggal_mulai" TIMESTAMP(3) NOT NULL,
    "tanggal_target_panen" TIMESTAMP(3),
    "tanggal_panen" TIMESTAMP(3),
    "berat_maggot_kg" DOUBLE PRECISION,
    "berat_frass_kg" DOUBLE PRECISION,
    "kondisi_hasil" TEXT,
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "batch_maggots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "batch_limbah_inputs" (
    "id" TEXT NOT NULL,
    "batch_id" TEXT NOT NULL,
    "setoran_limbah_id" TEXT NOT NULL,
    "berat_kg_digunakan" DOUBLE PRECISION,

    CONSTRAINT "batch_limbah_inputs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "distribusi" (
    "id" TEXT NOT NULL,
    "peternak_maggot_id" TEXT NOT NULL,
    "batch_id" TEXT,
    "penerima_nama" TEXT NOT NULL,
    "penerima_kontak" TEXT,
    "penerima_lokasi" TEXT,
    "berat_kg" DOUBLE PRECISION NOT NULL,
    "nilai_transaksi" DOUBLE PRECISION,
    "tanggal_distribusi" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "distribusi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pairings_sppg_id_peternak_maggot_id_key" ON "pairings"("sppg_id", "peternak_maggot_id");

-- CreateIndex
CREATE UNIQUE INDEX "batch_limbah_inputs_batch_id_setoran_limbah_id_key" ON "batch_limbah_inputs"("batch_id", "setoran_limbah_id");

-- AddForeignKey
ALTER TABLE "pairings" ADD CONSTRAINT "pairings_sppg_id_fkey" FOREIGN KEY ("sppg_id") REFERENCES "sppgs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pairings" ADD CONSTRAINT "pairings_peternak_maggot_id_fkey" FOREIGN KEY ("peternak_maggot_id") REFERENCES "peternak_maggots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "setoran_limbah" ADD CONSTRAINT "setoran_limbah_sppg_id_fkey" FOREIGN KEY ("sppg_id") REFERENCES "sppgs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "setoran_limbah" ADD CONSTRAINT "setoran_limbah_peternak_maggot_id_fkey" FOREIGN KEY ("peternak_maggot_id") REFERENCES "peternak_maggots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_maggots" ADD CONSTRAINT "batch_maggots_peternak_maggot_id_fkey" FOREIGN KEY ("peternak_maggot_id") REFERENCES "peternak_maggots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_limbah_inputs" ADD CONSTRAINT "batch_limbah_inputs_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batch_maggots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_limbah_inputs" ADD CONSTRAINT "batch_limbah_inputs_setoran_limbah_id_fkey" FOREIGN KEY ("setoran_limbah_id") REFERENCES "setoran_limbah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribusi" ADD CONSTRAINT "distribusi_peternak_maggot_id_fkey" FOREIGN KEY ("peternak_maggot_id") REFERENCES "peternak_maggots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribusi" ADD CONSTRAINT "distribusi_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batch_maggots"("id") ON DELETE SET NULL ON UPDATE CASCADE;
