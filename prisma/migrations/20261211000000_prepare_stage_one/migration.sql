-- DropIndex
DROP INDEX `publikasi_status_idx` ON `publikasi`;

-- AlterTable
ALTER TABLE `datasets` ADD COLUMN `antrePada` DATETIME(3) NULL,
    ADD COLUMN `checksumSha256` CHAR(64) NULL,
    ADD COLUMN `heartbeatPada` DATETIME(3) NULL,
    ADD COLUMN `isDummy` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `jumlahBarisInvalid` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `jumlahBarisValid` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `konfigurasiPenilaian` JSON NULL,
    ADD COLUMN `percobaanProses` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `pesanProses` TEXT NULL,
    ADD COLUMN `prosesDimulaiPada` DATETIME(3) NULL,
    ADD COLUMN `prosesId` VARCHAR(36) NULL,
    ADD COLUMN `prosesSelesaiPada` DATETIME(3) NULL,
    ADD COLUMN `ukuranFileBytes` INTEGER NULL,
    MODIFY `status` ENUM('DIUNGGAH', 'MENUNGGU', 'DIPROSES', 'SELESAI', 'GAGAL') NOT NULL DEFAULT 'DIUNGGAH';

-- AlterTable
ALTER TABLE `rumah` MODIFY `skorStruktur` DECIMAL(6, 2) NULL,
    MODIFY `skorNonStruktur` DECIMAL(6, 2) NULL,
    MODIFY `skorRuang` DECIMAL(6, 2) NULL,
    MODIFY `skorDinas` DECIMAL(6, 2) NULL,
    MODIFY `kategoriDinas` ENUM('RINGAN', 'SEDANG', 'BERAT') NULL;

-- AlterTable
ALTER TABLE `publikasi` ADD COLUMN `ditarikOlehId` INTEGER NULL,
    ADD COLUMN `ditarikPada` DATETIME(3) NULL,
    ADD COLUMN `isDummy` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `tahunAktif` INTEGER NULL;

-- CreateTable
CREATE TABLE `sessions` (
    `id` VARCHAR(36) NOT NULL,
    `userId` INTEGER NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `revokedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `sessions_userId_revokedAt_idx`(`userId`, `revokedAt`),
    INDEX `sessions_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `statistik_program` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tahun` INTEGER NOT NULL,
    `totalRtlh` INTEGER NOT NULL,
    `kuota` INTEGER NOT NULL,
    `realisasi` INTEGER NOT NULL,
    `perKecamatan` JSON NOT NULL,
    `sumber` VARCHAR(255) NULL,
    `isDummy` BOOLEAN NOT NULL DEFAULT false,
    `diperbaruiOlehId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `statistik_program_tahun_key`(`tahun`),
    INDEX `statistik_program_isDummy_idx`(`isDummy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `datasets_tahun_status_createdAt_idx` ON `datasets`(`tahun`, `status`, `createdAt`);

-- CreateIndex
CREATE INDEX `datasets_checksumSha256_idx` ON `datasets`(`checksumSha256`);

-- CreateIndex
CREATE INDEX `datasets_status_antrePada_idx` ON `datasets`(`status`, `antrePada`);

-- CreateIndex
CREATE INDEX `rumah_datasetId_kategoriDinas_idx` ON `rumah`(`datasetId`, `kategoriDinas`);

-- CreateIndex
CREATE UNIQUE INDEX `publikasi_tahunAktif_key` ON `publikasi`(`tahunAktif`);

-- CreateIndex
CREATE INDEX `publikasi_tahun_status_createdAt_idx` ON `publikasi`(`tahun`, `status`, `createdAt`);

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `statistik_program` ADD CONSTRAINT `statistik_program_diperbaruiOlehId_fkey` FOREIGN KEY (`diperbaruiOlehId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `publikasi` ADD CONSTRAINT `publikasi_ditarikOlehId_fkey` FOREIGN KEY (`ditarikOlehId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
