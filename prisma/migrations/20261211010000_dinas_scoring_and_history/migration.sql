-- AlterTable
ALTER TABLE `rumah` ADD COLUMN `sudahDitangani` BOOLEAN NULL,
    ADD COLUMN `tahunBantuanTerakhir` INTEGER NULL,
    MODIFY `kategoriDinas` ENUM('BAIK', 'RINGAN', 'SEDANG', 'BERAT') NULL,
    MODIFY `kategoriModel` ENUM('BAIK', 'RINGAN', 'SEDANG', 'BERAT') NULL;

-- AlterTable
ALTER TABLE `koreksi` MODIFY `kategoriKoreksi` ENUM('BAIK', 'RINGAN', 'SEDANG', 'BERAT') NULL;

-- CreateTable
CREATE TABLE `login_throttles` (
    `key` CHAR(64) NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `resetAt` DATETIME(3) NOT NULL,

    INDEX `login_throttles_resetAt_idx`(`resetAt`),
    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
