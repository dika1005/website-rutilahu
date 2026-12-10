-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `passwordHash` VARCHAR(255) NOT NULL,
    `role` ENUM('PETUGAS', 'ADMIN') NOT NULL,
    `aktif` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `datasets` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(150) NOT NULL,
    `tahun` INTEGER NOT NULL,
    `namaFile` VARCHAR(255) NOT NULL,
    `status` ENUM('DIUNGGAH', 'DIPROSES', 'SELESAI', 'GAGAL') NOT NULL DEFAULT 'DIUNGGAH',
    `jumlahBaris` INTEGER NOT NULL DEFAULT 0,
    `laporanValidasi` JSON NULL,
    `versiModel` VARCHAR(50) NULL,
    `shapGlobal` JSON NULL,
    `diunggahOlehId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `datasets_diunggahOlehId_idx`(`diunggahOlehId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rumah` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `datasetId` INTEGER NOT NULL,
    `kodeRumah` VARCHAR(50) NOT NULL,
    `kecamatan` VARCHAR(100) NOT NULL,
    `desa` VARCHAR(100) NOT NULL,
    `desil` INTEGER NULL,
    `pekerjaan` VARCHAR(100) NULL,
    `penghasilan` DECIMAL(12, 2) NULL,
    `luasBangunan` DECIMAL(8, 2) NULL,
    `jumlahPenghuni` INTEGER NULL,
    `kepemilikan` VARCHAR(50) NULL,
    `legalitasLahan` VARCHAR(50) NULL,
    `sumberAirMinum` VARCHAR(100) NULL,
    `sanitasi` VARCHAR(100) NULL,
    `komponenFisik` JSON NOT NULL,
    `skorStruktur` DECIMAL(6, 2) NOT NULL,
    `skorNonStruktur` DECIMAL(6, 2) NOT NULL,
    `skorRuang` DECIMAL(6, 2) NOT NULL,
    `skorDinas` DECIMAL(6, 2) NOT NULL,
    `kategoriDinas` ENUM('RINGAN', 'SEDANG', 'BERAT') NOT NULL,
    `skorPrioritas` DECIMAL(6, 4) NULL,
    `rankModel` INTEGER NULL,
    `kategoriModel` ENUM('RINGAN', 'SEDANG', 'BERAT') NULL,
    `alasanUtama` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rumah_datasetId_skorDinas_idx`(`datasetId`, `skorDinas`),
    INDEX `rumah_datasetId_rankModel_idx`(`datasetId`, `rankModel`),
    INDEX `rumah_datasetId_desa_idx`(`datasetId`, `desa`),
    UNIQUE INDEX `rumah_datasetId_kodeRumah_key`(`datasetId`, `kodeRumah`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `koreksi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `rumahId` INTEGER NOT NULL,
    `kategoriKoreksi` ENUM('RINGAN', 'SEDANG', 'BERAT') NULL,
    `catatan` TEXT NULL,
    `petugasId` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `koreksi_rumahId_key`(`rumahId`),
    INDEX `koreksi_petugasId_idx`(`petugasId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `publikasi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `datasetId` INTEGER NOT NULL,
    `tahun` INTEGER NOT NULL,
    `data` JSON NOT NULL,
    `status` ENUM('DRAFT', 'DISETUJUI', 'DITARIK') NOT NULL DEFAULT 'DRAFT',
    `disetujuiOlehId` INTEGER NULL,
    `disetujuiPada` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `publikasi_datasetId_idx`(`datasetId`),
    INDEX `publikasi_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `datasets` ADD CONSTRAINT `datasets_diunggahOlehId_fkey` FOREIGN KEY (`diunggahOlehId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rumah` ADD CONSTRAINT `rumah_datasetId_fkey` FOREIGN KEY (`datasetId`) REFERENCES `datasets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `koreksi` ADD CONSTRAINT `koreksi_rumahId_fkey` FOREIGN KEY (`rumahId`) REFERENCES `rumah`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `koreksi` ADD CONSTRAINT `koreksi_petugasId_fkey` FOREIGN KEY (`petugasId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `publikasi` ADD CONSTRAINT `publikasi_datasetId_fkey` FOREIGN KEY (`datasetId`) REFERENCES `datasets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `publikasi` ADD CONSTRAINT `publikasi_disetujuiOlehId_fkey` FOREIGN KEY (`disetujuiOlehId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
