-- Migration: Add spec_group_types table and group_type_id to spec_groups
-- Thêm bảng spec_group_types để quản lý các loại nhóm duy nhất (shared across products)

-- ============================================================
-- 1. TẠO BẢNG spec_group_types (Loại nhóm duy nhất)
-- ============================================================
CREATE TABLE IF NOT EXISTS `spec_group_types` (
  `group_type_id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `group_title_vi` VARCHAR(255) NOT NULL UNIQUE,
  `group_title_en` VARCHAR(255),
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `group_title_vi` (`group_title_vi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 2. THÊM CỘT group_type_id VÀO spec_groups
-- ============================================================
ALTER TABLE `spec_groups`
ADD COLUMN `group_type_id` INT DEFAULT NULL AFTER `product_id`,
ADD CONSTRAINT `fk_spec_groups_group_type_id`
  FOREIGN KEY (`group_type_id`)
  REFERENCES `spec_group_types` (`group_type_id`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

-- ============================================================
-- 3. MIGRATE DỮ LIỆU CÓ SẴN: Nhóm tất cả groups có cùng tên
-- ============================================================
-- Bước 1: Tạo group_type mới cho mỗi nhóm tên duy nhất
INSERT INTO `spec_group_types` (`group_title_vi`, `group_title_en`)
SELECT DISTINCT `group_title_vi`, `group_title_en`
FROM `spec_groups`
ON DUPLICATE KEY UPDATE `group_title_en` = COALESCE(`group_title_en`, VALUES(`group_title_en`));

-- Bước 2: Update spec_groups để reference group_type_id
UPDATE `spec_groups` sg
INNER JOIN `spec_group_types` sgt
  ON sg.`group_title_vi` = sgt.`group_title_vi`
  AND (sg.`group_title_en` IS NULL OR sg.`group_title_en` = sgt.`group_title_en`)
SET sg.`group_type_id` = sgt.`group_type_id`;
