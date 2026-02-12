-- ============================================
-- Migration: Add bilingual support to News table
-- Chuyển đổi bảng News sang hỗ trợ đa ngôn ngữ (EN/VI)
-- Giống cấu trúc của bảng events
-- ============================================

-- Bước 1: Thêm các cột mới cho đa ngôn ngữ
ALTER TABLE `News`
  ADD COLUMN `title_en` VARCHAR(255) NOT NULL DEFAULT '' AFTER `id`,
  ADD COLUMN `title_vi` VARCHAR(255) NOT NULL DEFAULT '' AFTER `title_en`,
  ADD COLUMN `description_en` TEXT DEFAULT NULL AFTER `title_vi`,
  ADD COLUMN `description_vi` TEXT DEFAULT NULL AFTER `description_en`,
  ADD COLUMN `content_en` LONGTEXT DEFAULT NULL AFTER `description_vi`,
  ADD COLUMN `content_vi` LONGTEXT DEFAULT NULL AFTER `content_en`;

-- Bước 2: Copy dữ liệu cũ sang cột mới (dùng cột cũ làm tiếng Việt)
UPDATE `News` SET
  `title_vi` = `title`,
  `title_en` = `title`,
  `description_vi` = `description`,
  `description_en` = `description`,
  `content_vi` = `content`,
  `content_en` = `content`;

-- Bước 3: Xóa các cột cũ
ALTER TABLE `News`
  DROP COLUMN `title`,
  DROP COLUMN `description`,
  DROP COLUMN `content`;
