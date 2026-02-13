-- ============================================
-- Migration: Create LearningCenters table
-- Tạo bảng LearningCenters với hỗ trợ đa ngôn ngữ (EN/VI)
-- ============================================

CREATE TABLE `LearningCenters` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title_en` VARCHAR(255) NOT NULL,
  `title_vi` VARCHAR(255) NOT NULL,
  `description_en` TEXT DEFAULT NULL,
  `description_vi` TEXT DEFAULT NULL,
  `content_en` LONGTEXT DEFAULT NULL,
  `content_vi` LONGTEXT DEFAULT NULL,
  `image` VARCHAR(500) DEFAULT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'General',
  `author_en` VARCHAR(255) DEFAULT 'DJI Enterprise',
  `author_vi` VARCHAR(255) DEFAULT 'DJI Enterprise',
  `publish_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `is_featured` BOOLEAN DEFAULT FALSE,
  `is_active` BOOLEAN DEFAULT TRUE,
  `order` INT DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_category` (`category`),
  INDEX `idx_is_active` (`is_active`),
  INDEX `idx_is_featured` (`is_featured`),
  INDEX `idx_publish_date` (`publish_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;