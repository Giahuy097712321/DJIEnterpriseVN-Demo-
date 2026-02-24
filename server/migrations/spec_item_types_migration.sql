-- Migration: Add spec_item_types table and spec_item_type_id to spec_items
-- Purpose: Create centralized item type registry for sharing and comparison across products

-- ============================================================
-- 1. CREATE SPEC_ITEM_TYPES TABLE (If not exists)
-- ============================================================
CREATE TABLE IF NOT EXISTS `spec_item_types` (
  `spec_item_type_id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `spec_title_vi` VARCHAR(255) NOT NULL UNIQUE,
  `spec_title_en` VARCHAR(255),
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `spec_title_vi` (`spec_title_vi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 2. ADD spec_item_type_id COLUMN TO spec_items
-- ============================================================
ALTER TABLE `spec_items`
ADD COLUMN IF NOT EXISTS `spec_item_type_id` INT DEFAULT NULL AFTER `group_id`,
ADD CONSTRAINT IF NOT EXISTS `fk_spec_items_spec_item_type_id`
  FOREIGN KEY (`spec_item_type_id`)
  REFERENCES `spec_item_types` (`spec_item_type_id`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

-- ============================================================
-- 3. MIGRATE EXISTING DATA: Create item types from unique titles
-- ============================================================
INSERT IGNORE INTO `spec_item_types` (`spec_title_vi`, `spec_title_en`)
SELECT DISTINCT 
  COALESCE(`spec_title_vi`, 'Unnamed Item') as `spec_title_vi`,
  `spec_title_en`
FROM `spec_items`
WHERE `spec_title_vi` IS NOT NULL OR `spec_title_en` IS NOT NULL;

-- ============================================================
-- 4. LINK spec_items TO spec_item_types
-- ============================================================
UPDATE `spec_items` si
INNER JOIN `spec_item_types` sit
  ON si.`spec_title_vi` = sit.`spec_title_vi`
SET si.`spec_item_type_id` = sit.`spec_item_type_id`
WHERE si.`spec_item_type_id` IS NULL AND si.`spec_title_vi` IS NOT NULL;

-- ============================================================
-- 5. HANDLE ROWS WITH NULL TITLES
-- ============================================================
INSERT IGNORE INTO `spec_item_types` (`spec_title_vi`, `spec_title_en`)
VALUES ('Default Item', 'Default Item');

UPDATE `spec_items`
SET `spec_item_type_id` = (
  SELECT `spec_item_type_id` FROM `spec_item_types` 
  WHERE `spec_title_vi` = 'Default Item' 
  LIMIT 1
)
WHERE `spec_item_type_id` IS NULL;

-- ============================================================
-- 6. VERIFY DATA MIGRATION (OPTIONAL - uncomment to check)
-- ============================================================
-- SELECT COUNT(*) as total_spec_items, 
--        COUNT(spec_item_type_id) as with_item_type,
--        COUNT(CASE WHEN spec_item_type_id IS NULL THEN 1 END) as null_item_type
-- FROM `spec_items`;
