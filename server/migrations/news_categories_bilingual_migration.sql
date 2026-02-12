-- ============================================
-- Migration: Add bilingual support to NewsCategories table
-- Chuyển đổi bảng NewsCategories sang hỗ trợ đa ngôn ngữ (EN/VI)
-- ============================================

-- Bước 1: Thêm các cột mới cho đa ngôn ngữ
ALTER TABLE `NewsCategories`
  ADD COLUMN `name_en` VARCHAR(255) NOT NULL DEFAULT '' AFTER `id`,
  ADD COLUMN `name_vi` VARCHAR(255) NOT NULL DEFAULT '' AFTER `name_en`;

-- Bước 2: Copy dữ liệu cũ sang cột mới
UPDATE `NewsCategories` SET
  `name_vi` = `name`,
  `name_en` = `name`;

-- Bước 3: Xóa cột cũ
ALTER TABLE `NewsCategories`
  DROP COLUMN `name`;
