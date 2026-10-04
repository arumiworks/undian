-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 04, 2026 at 03:19 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `rucika_undian`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `nama` varchar(191) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `animation_presets`
--

CREATE TABLE `animation_presets` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `type` enum('spin','reveal','particle','transition') NOT NULL,
  `config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`config`)),
  `preview_gif` varchar(1024) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_log`
--

CREATE TABLE `audit_log` (
  `id` int(11) NOT NULL,
  `admin_id` int(11) DEFAULT NULL,
  `aksi` varchar(100) NOT NULL,
  `detail` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`detail`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `background_presets`
--

CREATE TABLE `background_presets` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `type` enum('solid','gradient','image','video','animated') NOT NULL,
  `config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`config`)),
  `preview_url` varchar(1024) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

CREATE TABLE `brands` (
  `id` int(11) NOT NULL,
  `code` varchar(60) NOT NULL,
  `name` varchar(191) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `draw_lock`
--

CREATE TABLE `draw_lock` (
  `id` int(11) NOT NULL DEFAULT 1,
  `is_locked` tinyint(1) DEFAULT 0,
  `locked_by` int(11) DEFAULT NULL,
  `locked_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hadiah`
--

CREATE TABLE `hadiah` (
  `id` int(11) NOT NULL,
  `nama` varchar(191) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `gambar_url` varchar(255) DEFAULT NULL,
  `bg_image_url` varchar(255) DEFAULT NULL,
  `template_id` int(11) DEFAULT NULL,
  `preset_id` int(11) DEFAULT NULL,
  `jumlah_default` int(11) DEFAULT 1,
  `bolehMenangLebihDariSatu` tinyint(1) DEFAULT 0,
  `bolehMenangLagiSamaPrize` tinyint(1) DEFAULT 0,
  `urutan_display` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hadiah_templates`
--

CREATE TABLE `hadiah_templates` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `slug` varchar(191) DEFAULT NULL,
  `brand_id` int(11) DEFAULT NULL,
  `image_url` varchar(1024) DEFAULT NULL,
  `bg_image_url` varchar(1024) DEFAULT NULL,
  `jumlah_default` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `category` varchar(100) DEFAULT 'general',
  `tags` varchar(500) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1
) ;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `version` varchar(255) NOT NULL,
  `class` varchar(255) NOT NULL,
  `group` varchar(255) NOT NULL,
  `namespace` varchar(255) NOT NULL,
  `time` int(11) NOT NULL,
  `batch` int(11) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pemenang`
--

CREATE TABLE `pemenang` (
  `id` int(11) NOT NULL,
  `peserta_id` int(11) NOT NULL,
  `hadiah_id` int(11) NOT NULL,
  `ronde_id` int(11) DEFAULT NULL,
  `is_preselected` tinyint(1) DEFAULT 0,
  `display_token` varchar(128) DEFAULT NULL,
  `urutan_ke` int(11) DEFAULT 1,
  `dibatalkan` tinyint(1) DEFAULT 0,
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `animation_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`animation_data`)),
  `revealed_at` timestamp NULL DEFAULT NULL,
  `display_order` int(11) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Triggers `pemenang`
--
DELIMITER $$
CREATE TRIGGER `before_pemenang_insert` BEFORE INSERT ON `pemenang` FOR EACH ROW BEGIN
    IF NEW.animation_data IS NULL THEN
        SET NEW.animation_data = JSON_OBJECT(
            'revealDelay', NEW.urutan_ke * 100,
            'boxIndex', NEW.urutan_ke,
            'animationType', 'scale'
        );
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `peserta`
--

CREATE TABLE `peserta` (
  `id` int(11) NOT NULL,
  `nama` varchar(191) NOT NULL,
  `kontak` varchar(150) DEFAULT NULL,
  `external_code` varchar(64) DEFAULT NULL,
  `kupon_undian` varchar(50) DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta`)),
  `aktif` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pra_pemenang`
--

CREATE TABLE `pra_pemenang` (
  `id` int(11) NOT NULL,
  `peserta_id` int(11) NOT NULL,
  `hadiah_id` int(11) NOT NULL,
  `ronde_id` int(11) DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `presets`
--

CREATE TABLE `presets` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `slug` varchar(191) DEFAULT NULL,
  `brand_id` int(11) DEFAULT NULL,
  `cols` tinyint(3) UNSIGNED NOT NULL DEFAULT 3,
  `total_hadiah` int(11) DEFAULT NULL,
  `config` longtext NOT NULL,
  `thumbnail_url` varchar(1024) DEFAULT NULL,
  `preview_url` varchar(1024) DEFAULT NULL,
  `author_id` int(11) DEFAULT NULL,
  `version` int(11) DEFAULT 1,
  `is_public` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `animation_config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`animation_config`)),
  `sound_config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`sound_config`)),
  `keyboard_shortcuts` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`keyboard_shortcuts`)),
  `ui_config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`ui_config`)),
  `is_default` tinyint(1) DEFAULT 0
) ;

-- --------------------------------------------------------

--
-- Table structure for table `preset_assets`
--

CREATE TABLE `preset_assets` (
  `id` int(11) NOT NULL,
  `preset_id` int(11) NOT NULL,
  `type` varchar(50) NOT NULL,
  `url` varchar(1024) NOT NULL,
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Table structure for table `preset_usage`
--

CREATE TABLE `preset_usage` (
  `id` int(11) NOT NULL,
  `preset_id` int(11) NOT NULL,
  `ronde_id` int(11) DEFAULT NULL,
  `hadiah_id` int(11) DEFAULT NULL,
  `applied_by` int(11) DEFAULT NULL,
  `config_snapshot` longtext NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Table structure for table `ronde`
--

CREATE TABLE `ronde` (
  `id` int(11) NOT NULL,
  `nama` varchar(191) NOT NULL,
  `started_at` datetime DEFAULT NULL,
  `ended_at` datetime DEFAULT NULL,
  `urutan` int(11) DEFAULT 0,
  `status` enum('draft','open','closed') DEFAULT 'draft',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sound_effects`
--

CREATE TABLE `sound_effects` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `type` enum('start','spin','reveal','win','background') NOT NULL,
  `file_url` varchar(1024) NOT NULL,
  `volume` decimal(3,2) DEFAULT 0.50,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `undian_presets`
--

CREATE TABLE `undian_presets` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `brand_code` varchar(191) DEFAULT NULL,
  `columns_per_row` int(11) DEFAULT 3,
  `max_width` int(11) DEFAULT 1200,
  `gap` int(11) DEFAULT 20,
  `box_width` int(11) DEFAULT 400,
  `box_height` int(11) DEFAULT 200,
  `box_radius` int(11) DEFAULT 14,
  `box_border` varchar(191) DEFAULT NULL,
  `box_shadow` varchar(191) DEFAULT NULL,
  `text_style` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`text_style`)),
  `title_style` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`title_style`)),
  `background_style` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`background_style`)),
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ;

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_winner_statistics`
-- (See below for the actual view)
--
CREATE TABLE `v_winner_statistics` (
`hadiah_nama` varchar(191)
,`ronde_nama` varchar(191)
,`total_pemenang` bigint(21)
,`total_preselected` decimal(22,0)
,`total_dibatalkan` decimal(22,0)
,`target_pemenang` int(11)
,`persentase_tercapai` decimal(27,4)
);

-- --------------------------------------------------------

--
-- Structure for view `v_winner_statistics`
--
DROP TABLE IF EXISTS `v_winner_statistics`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_winner_statistics`  AS SELECT `h`.`nama` AS `hadiah_nama`, `r`.`nama` AS `ronde_nama`, count(`p`.`id`) AS `total_pemenang`, sum(case when `p`.`is_preselected` = 1 then 1 else 0 end) AS `total_preselected`, sum(case when `p`.`dibatalkan` = 1 then 1 else 0 end) AS `total_dibatalkan`, `h`.`jumlah_default` AS `target_pemenang`, count(`p`.`id`) / `h`.`jumlah_default` * 100 AS `persentase_tercapai` FROM ((`hadiah` `h` left join `pemenang` `p` on(`h`.`id` = `p`.`hadiah_id` and `p`.`dibatalkan` = 0)) left join `ronde` `r` on(`p`.`ronde_id` = `r`.`id`)) GROUP BY `h`.`id`, `r`.`id` ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `animation_presets`
--
ALTER TABLE `animation_presets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_type` (`type`);

--
-- Indexes for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_audit_admin` (`admin_id`);

--
-- Indexes for table `background_presets`
--
ALTER TABLE `background_presets`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `brands`
--
ALTER TABLE `brands`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `draw_lock`
--
ALTER TABLE `draw_lock`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_lock_admin` (`locked_by`);

--
-- Indexes for table `hadiah`
--
ALTER TABLE `hadiah`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_hadiah_preset` (`preset_id`),
  ADD KEY `idx_hadiah_template` (`template_id`);

--
-- Indexes for table `hadiah_templates`
--
ALTER TABLE `hadiah_templates`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_active` (`is_active`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `pemenang`
--
ALTER TABLE `pemenang`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_pemenang_peserta` (`peserta_id`),
  ADD KEY `idx_pemenang_hadiah` (`hadiah_id`),
  ADD KEY `idx_pemenang_ronde` (`ronde_id`),
  ADD KEY `idx_dibatalkan` (`dibatalkan`),
  ADD KEY `idx_is_preselected` (`is_preselected`),
  ADD KEY `idx_display_order` (`display_order`);

--
-- Indexes for table `peserta`
--
ALTER TABLE `peserta`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_kupon` (`kupon_undian`),
  ADD KEY `external_code` (`external_code`),
  ADD KEY `aktif` (`aktif`);

--
-- Indexes for table `pra_pemenang`
--
ALTER TABLE `pra_pemenang`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_pra_peserta` (`peserta_id`),
  ADD KEY `idx_pra_hadiah` (`hadiah_id`);

--
-- Indexes for table `presets`
--
ALTER TABLE `presets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_presets_brand` (`brand_id`),
  ADD KEY `idx_presets_author` (`author_id`);

--
-- Indexes for table `preset_assets`
--
ALTER TABLE `preset_assets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_preset_assets_preset` (`preset_id`);

--
-- Indexes for table `preset_usage`
--
ALTER TABLE `preset_usage`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_preset_usage_preset` (`preset_id`),
  ADD KEY `fk_preset_usage_ronde` (`ronde_id`),
  ADD KEY `fk_preset_usage_hadiah` (`hadiah_id`),
  ADD KEY `fk_preset_usage_admin` (`applied_by`);

--
-- Indexes for table `ronde`
--
ALTER TABLE `ronde`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `sound_effects`
--
ALTER TABLE `sound_effects`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `undian_presets`
--
ALTER TABLE `undian_presets`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `animation_presets`
--
ALTER TABLE `animation_presets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `audit_log`
--
ALTER TABLE `audit_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `background_presets`
--
ALTER TABLE `background_presets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `brands`
--
ALTER TABLE `brands`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `hadiah`
--
ALTER TABLE `hadiah`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `hadiah_templates`
--
ALTER TABLE `hadiah_templates`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pemenang`
--
ALTER TABLE `pemenang`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `peserta`
--
ALTER TABLE `peserta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pra_pemenang`
--
ALTER TABLE `pra_pemenang`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `presets`
--
ALTER TABLE `presets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `preset_assets`
--
ALTER TABLE `preset_assets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `preset_usage`
--
ALTER TABLE `preset_usage`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ronde`
--
ALTER TABLE `ronde`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sound_effects`
--
ALTER TABLE `sound_effects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `undian_presets`
--
ALTER TABLE `undian_presets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD CONSTRAINT `fk_audit_admin` FOREIGN KEY (`admin_id`) REFERENCES `admin` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `draw_lock`
--
ALTER TABLE `draw_lock`
  ADD CONSTRAINT `fk_lock_admin` FOREIGN KEY (`locked_by`) REFERENCES `admin` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `hadiah`
--
ALTER TABLE `hadiah`
  ADD CONSTRAINT `fk_hadiah_preset` FOREIGN KEY (`preset_id`) REFERENCES `presets` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_hadiah_template` FOREIGN KEY (`template_id`) REFERENCES `hadiah_templates` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `pemenang`
--
ALTER TABLE `pemenang`
  ADD CONSTRAINT `fk_pemenang_hadiah` FOREIGN KEY (`hadiah_id`) REFERENCES `hadiah` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pemenang_peserta` FOREIGN KEY (`peserta_id`) REFERENCES `peserta` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pra_pemenang`
--
ALTER TABLE `pra_pemenang`
  ADD CONSTRAINT `fk_pra_hadiah` FOREIGN KEY (`hadiah_id`) REFERENCES `hadiah` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pra_peserta` FOREIGN KEY (`peserta_id`) REFERENCES `peserta` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `presets`
--
ALTER TABLE `presets`
  ADD CONSTRAINT `fk_presets_author` FOREIGN KEY (`author_id`) REFERENCES `admin` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_presets_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `preset_assets`
--
ALTER TABLE `preset_assets`
  ADD CONSTRAINT `fk_preset_assets_preset` FOREIGN KEY (`preset_id`) REFERENCES `presets` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `preset_usage`
--
ALTER TABLE `preset_usage`
  ADD CONSTRAINT `fk_preset_usage_admin` FOREIGN KEY (`applied_by`) REFERENCES `admin` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_preset_usage_hadiah` FOREIGN KEY (`hadiah_id`) REFERENCES `hadiah` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_preset_usage_preset` FOREIGN KEY (`preset_id`) REFERENCES `presets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_preset_usage_ronde` FOREIGN KEY (`ronde_id`) REFERENCES `ronde` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
