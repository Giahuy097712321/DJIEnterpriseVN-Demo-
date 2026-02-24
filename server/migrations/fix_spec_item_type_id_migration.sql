-- Migration: Fix spec_item_type_id data migration and constraints
-- Purpose: Ensure all existing spec_items have valid spec_item_type_id references

-- ============================================================
-- 1. CHECK: Create spec_item_types table if not exists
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
-- 2. ADD spec_item_type_id column if it doesn't exist
-- ============================================================
ALTER TABLE `spec_items`
ADD COLUMN IF NOT EXISTS `spec_item_type_id` INT DEFAULT NULL AFTER `group_id`;

-- ============================================================
-- 3. CREATE item types from existing item titles in spec_items
-- ============================================================
INSERT IGNORE INTO `spec_item_types` (`spec_title_vi`, `spec_title_en`)
SELECT DISTINCT 
  COALESCE(`spec_title_vi`, 'Unnamed Item') as `spec_title_vi`,
  `spec_title_en`
FROM `spec_items`
WHERE `spec_title_vi` IS NOT NULL OR `spec_title_en` IS NOT NULL;

-- ============================================================
-- 4. MIGRATE DATA: Link spec_items to spec_item_types
-- ============================================================
UPDATE `spec_items` si
INNER JOIN `spec_item_types` sit
  ON si.`spec_title_vi` = sit.`spec_title_vi`
SET si.`spec_item_type_id` = sit.`spec_item_type_id`
WHERE si.`spec_item_type_id` IS NULL AND si.`spec_title_vi` IS NOT NULL;

-- ============================================================
-- 5. For rows with NULL spec_title_vi, assign to default item type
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
-- 6. ADD FOREIGN KEY CONSTRAINT (if not already present)
-- ============================================================
ALTER TABLE `spec_items` 
DROP FOREIGN KEY IF EXISTS `fk_spec_items_spec_item_type_id`,
DROP FOREIGN KEY IF EXISTS `spec_items_spec_item_type_id_foreign_idx`;

-- Add the FK constraint
ALTER TABLE `spec_items`
ADD CONSTRAINT `fk_spec_items_spec_item_type_id`
  FOREIGN KEY (`spec_item_type_id`)
  REFERENCES `spec_item_types` (`spec_item_type_id`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

-- ============================================================
-- 7. VERIFY: Check the migration results
-- ============================================================
-- SELECT COUNT(*) as total_spec_items, 
--        COUNT(spec_item_type_id) as with_item_type,
--        COUNT(CASE WHEN spec_item_type_id IS NULL THEN 1 END) as null_item_type
-- FROM `spec_items`;
