CREATE TABLE `worker_heartbeats` (
    `id` VARCHAR(36) NOT NULL,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lastSeenAt` DATETIME(3) NOT NULL,
    `stoppedAt` DATETIME(3) NULL,

    INDEX `worker_heartbeats_stoppedAt_lastSeenAt_idx`(`stoppedAt`, `lastSeenAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
