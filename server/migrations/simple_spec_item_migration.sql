-- Direct migration to add spec_item_type_id to spec_items table
-- This is a simplified version that handles cases where column might already exist

-- ============================================================
-- 1. CREATE spec_item_types TABLE IF NOT EXISTS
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
-- 2. ADD COLUMN: spec_item_type_id to spec_items
-- ============================================================
-- First check if column exists, if not add it
ALTER TABLE `spec_items`
ADD COLUMN IF NOT EXISTS `spec_item_type_id` INT DEFAULT NULL AFTER `group_id`;

-- ============================================================
-- 3. CREATE ITEM TYPES FROM EXISTING TITLES (if titles exist)
-- ============================================================
-- Check if spec_title_vi column still exists
SET @col_exists := 0;
SELECT COUNT(*) INTO @col_exists
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'spec_items' 
  AND COLUMN_NAME = 'spec_title_vi'
  AND TABLE_SCHEMA = DATABASE();

-- Only insert if we have titles to migrate
IF @col_exists = 1 THEN
  INSERT IGNORE INTO `spec_item_types` (`spec_title_vi`, `spec_title_en`)
  SELECT DISTINCT 
    COALESCE(`spec_title_vi`, 'Default Item') as `spec_title_vi`,
    `spec_title_en`
  FROM `spec_items`
  WHERE `spec_title_vi` IS NOT NULL OR `spec_title_en` IS NOT NULL;
  
  -- Link existing items to item types
  UPDATE `spec_items` si
  INNER JOIN `spec_item_types` sit
    ON si.`spec_title_vi` = sit.`spec_title_vi`
  SET si.`spec_item_type_id` = sit.`spec_item_type_id`
  WHERE si.`spec_item_type_id` IS NULL AND si.`spec_title_vi` IS NOT NULL;
END IF;

-- ============================================================
-- 4. HANDLE NULL spec_item_type_id VALUES
-- ============================================================
-- Ensure default item type exists
INSERT IGNORE INTO `spec_item_types` (`spec_title_vi`, `spec_title_en`)
VALUES ('Default Item', 'Default Item');

-- Set any remaining NULL spec_item_type_id to default
UPDATE `spec_items`
SET `spec_item_type_id` = (
  SELECT `spec_item_type_id` FROM `spec_item_types` 
  WHERE `spec_title_vi` = 'Default Item' 
  LIMIT 1
)
WHERE `spec_item_type_id` IS NULL;

-- ============================================================
-- 5. ADD FOREIGN KEY CONSTRAINT
-- ============================================================
-- Remove old FK if it exists
ALTER TABLE `spec_items` 
DROP FOREIGN KEY IF EXISTS `fk_spec_items_spec_item_type_id`,
DROP FOREIGN KEY IF EXISTS `spec_items_spec_item_type_id_foreign_idx`;

-- Add new FK constraint
ALTER TABLE `spec_items`
ADD CONSTRAINT `fk_spec_items_spec_item_type_id`
  FOREIGN KEY (`spec_item_type_id`)
  REFERENCES `spec_item_types` (`spec_item_type_id`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;
