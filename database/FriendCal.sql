-- FriendCal - MariaDB/MySQL Importdatei
-- Stand: 30.11.2026
--
-- Import:
-- 1. In MariaDB, phpMyAdmin oder Adminer eine leere Datenbank auswählen.
-- 2. Diese Datei importieren.
--
-- Achtung: Beim erneuten Import werden die fünf FriendCal-Tabellen
-- in der ausgewählten Datenbank gelöscht und neu erstellt.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `event_participants`;
DROP TABLE IF EXISTS `group_members`;
DROP TABLE IF EXISTS `events`;
DROP TABLE IF EXISTS `friend_groups`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `uq_users_username` UNIQUE (`username`),
  CONSTRAINT `uq_users_email` UNIQUE (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `friend_groups` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(500) NULL,
  `created_by` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_friend_groups_created_by` (`created_by`),
  CONSTRAINT `fk_friend_groups_created_by`
    FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `events` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `location` VARCHAR(255) NULL,
  `start_time` DATETIME NOT NULL,
  `end_time` DATETIME NOT NULL,
  `event_type` ENUM('appointment', 'availability') NOT NULL DEFAULT 'appointment',
  `visibility` ENUM('private', 'group', 'shared') NOT NULL DEFAULT 'private',
  `creator_id` INT UNSIGNED NOT NULL,
  `group_id` INT UNSIGNED NULL,
  `allow_plus_one` TINYINT(1) NOT NULL DEFAULT 0,
  `max_participants` INT UNSIGNED NULL,
  `registration_deadline` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_events_creator_id` (`creator_id`),
  KEY `idx_events_group_id` (`group_id`),
  KEY `idx_events_time_range` (`start_time`, `end_time`),
  CONSTRAINT `fk_events_creator`
    FOREIGN KEY (`creator_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_events_group`
    FOREIGN KEY (`group_id`) REFERENCES `friend_groups` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `chk_events_end_after_start`
    CHECK (`end_time` > `start_time`),
  CONSTRAINT `chk_events_positive_max_participants`
    CHECK (`max_participants` IS NULL OR `max_participants` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `group_members` (
  `user_id` INT UNSIGNED NOT NULL,
  `group_id` INT UNSIGNED NOT NULL,
  `role` ENUM('admin', 'member') NOT NULL DEFAULT 'member',
  `joined_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `group_id`),
  KEY `idx_group_members_group_id` (`group_id`),
  CONSTRAINT `fk_group_members_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_group_members_group`
    FOREIGN KEY (`group_id`) REFERENCES `friend_groups` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `event_participants` (
  `user_id` INT UNSIGNED NOT NULL,
  `event_id` INT UNSIGNED NOT NULL,
  `status` ENUM('invited', 'interested', 'accepted', 'declined') NOT NULL DEFAULT 'invited',
  `responded_at` DATETIME NULL,
  `invited_by_user_id` INT UNSIGNED NULL,
  `plus_one_name` VARCHAR(100) NULL,
  PRIMARY KEY (`user_id`, `event_id`),
  KEY `idx_event_participants_event_id` (`event_id`),
  KEY `idx_event_participants_invited_by` (`invited_by_user_id`),
  CONSTRAINT `fk_event_participants_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_event_participants_event`
    FOREIGN KEY (`event_id`) REFERENCES `events` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_event_participants_invited_by`
    FOREIGN KEY (`invited_by_user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

START TRANSACTION;

-- Das Demo-Passwort für alle Benutzer lautet: Demo123!
INSERT INTO `users`
  (`id`, `username`, `name`, `email`, `password_hash`, `created_at`)
VALUES
  (1, 'priska', 'Priska Gautschi', 'priska@example.com', '$2b$10$neTCraMiv8jqxHiW8Ig2hOioRlFqQJTiG9O2PghxGkW7XQ/DzCpEi', '2026-11-30 12:00:00'),
  (2, 'joel', 'Joel Muster', 'joel@example.com', '$2b$10$neTCraMiv8jqxHiW8Ig2hOioRlFqQJTiG9O2PghxGkW7XQ/DzCpEi', '2026-11-30 12:00:00'),
  (3, 'mia', 'Mia Beispiel', 'mia@example.com', '$2b$10$neTCraMiv8jqxHiW8Ig2hOioRlFqQJTiG9O2PghxGkW7XQ/DzCpEi', '2026-11-30 12:00:00'),
  (4, 'noah', 'Noah Beispiel', 'noah@example.com', '$2b$10$neTCraMiv8jqxHiW8Ig2hOioRlFqQJTiG9O2PghxGkW7XQ/DzCpEi', '2026-11-30 12:00:00'),
  (5, 'lea', 'Lea Beispiel', 'lea@example.com', '$2b$10$neTCraMiv8jqxHiW8Ig2hOioRlFqQJTiG9O2PghxGkW7XQ/DzCpEi', '2026-11-30 12:00:00');

INSERT INTO `friend_groups`
  (`id`, `name`, `description`, `created_by`, `created_at`)
VALUES
  (1, 'Freizeitcrew', 'Spontane Treffen und gemeinsame Freizeit.', 1, '2026-11-30 12:05:00'),
  (2, 'Wanderfreunde', 'Planung von Wanderungen und Ausflügen.', 2, '2026-11-30 12:05:00'),
  (3, 'Lernteam', 'Gemeinsame Lerntermine für die Schule.', 3, '2026-11-30 12:05:00'),
  (4, 'Spieleabend', 'Gruppe für Brett- und Kartenspiele.', 4, '2026-11-30 12:05:00'),
  (5, 'Familie', 'Private Termine innerhalb der Familie.', 5, '2026-11-30 12:05:00');

INSERT INTO `events`
  (`id`, `title`, `description`, `location`, `start_time`, `end_time`, `event_type`, `visibility`, `creator_id`, `group_id`, `allow_plus_one`, `max_participants`, `registration_deadline`, `created_at`, `updated_at`)
VALUES
  (1, 'Gemeinsamer Spieleabend', 'Brettspiele und Snacks. Eine Begleitperson ist erlaubt.', 'Bei Noah', '2026-12-05 18:30:00', '2026-12-05 23:00:00', 'appointment', 'group', 4, 4, 1, 8, '2026-12-04 18:00:00', '2026-11-30 12:10:00', '2026-11-30 12:10:00'),
  (2, 'Freier Nachmittag von Priska', 'Spontan Zeit für Kaffee oder einen Spaziergang.', NULL, '2026-12-06 13:00:00', '2026-12-06 18:00:00', 'availability', 'group', 1, 1, 0, NULL, NULL, '2026-11-30 12:10:00', '2026-11-30 12:10:00'),
  (3, 'Freier Nachmittag von Joel', 'Offenes Zeitfenster für spontane Pläne.', NULL, '2026-12-06 15:00:00', '2026-12-06 20:00:00', 'availability', 'group', 2, 1, 0, NULL, NULL, '2026-11-30 12:10:00', '2026-11-30 12:10:00'),
  (4, 'Arzttermin', 'Persönlicher und nur privat sichtbarer Termin.', 'Arztpraxis', '2026-12-07 09:00:00', '2026-12-07 10:00:00', 'appointment', 'private', 3, NULL, 0, 1, NULL, '2026-11-30 12:10:00', '2026-11-30 12:10:00'),
  (5, 'Gemeinsames Abendessen', 'Ein direkt mit ausgewählten Personen geteilter Termin.', 'Restaurant Bahnhof', '2026-12-10 19:00:00', '2026-12-10 21:30:00', 'appointment', 'shared', 5, NULL, 1, 6, '2026-12-09 12:00:00', '2026-11-30 12:10:00', '2026-11-30 12:10:00');

INSERT INTO `group_members`
  (`user_id`, `group_id`, `role`, `joined_at`)
VALUES
  (1, 1, 'admin', '2026-11-30 12:06:00'),
  (2, 1, 'member', '2026-11-30 12:06:00'),
  (3, 1, 'member', '2026-11-30 12:06:00'),
  (2, 2, 'admin', '2026-11-30 12:06:00'),
  (5, 2, 'member', '2026-11-30 12:06:00'),
  (3, 3, 'admin', '2026-11-30 12:06:00'),
  (4, 4, 'admin', '2026-11-30 12:06:00'),
  (5, 5, 'admin', '2026-11-30 12:06:00');

INSERT INTO `event_participants`
  (`user_id`, `event_id`, `status`, `responded_at`, `invited_by_user_id`, `plus_one_name`)
VALUES
  (1, 1, 'accepted', '2026-11-30 12:15:00', 4, 'Alex'),
  (2, 1, 'interested', '2026-11-30 12:16:00', 4, NULL),
  (3, 1, 'invited', NULL, 4, NULL),
  (4, 5, 'accepted', '2026-11-30 12:17:00', 5, NULL),
  (1, 5, 'declined', '2026-11-30 12:18:00', 5, NULL);

COMMIT;

-- Kontrolle der Anzahl Testdatensätze
SELECT 'users' AS `table_name`, COUNT(*) AS `records` FROM `users`
UNION ALL
SELECT 'friend_groups', COUNT(*) FROM `friend_groups`
UNION ALL
SELECT 'events', COUNT(*) FROM `events`
UNION ALL
SELECT 'group_members', COUNT(*) FROM `group_members`
UNION ALL
SELECT 'event_participants', COUNT(*) FROM `event_participants`;
