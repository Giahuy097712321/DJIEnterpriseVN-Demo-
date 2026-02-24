-- Migration: Fix group_type_id data migration and constraints
-- Purpose: Ensure all existing spec_groups have valid group_type_id references
-- This migration handles the complete data migration path

-- ============================================================
-- 1. CHECK: Create spec_group_types table if not exists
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
-- 2. ADD group_type_id column if it doesn't exist
-- ============================================================
ALTER TABLE `spec_groups`
ADD COLUMN IF NOT EXISTS `group_type_id` INT DEFAULT NULL AFTER `product_id`;

-- ============================================================
-- 3. CREATE group types from existing group titles in spec_groups
-- ============================================================
-- First, insert unique group titles into spec_group_types
INSERT IGNORE INTO `spec_group_types` (`group_title_vi`, `group_title_en`)
SELECT DISTINCT 
  COALESCE(`group_title_vi`, 'Unnamed Group') as `group_title_vi`,
  `group_title_en`
FROM `spec_groups`
WHERE `group_title_vi` IS NOT NULL OR `group_title_en` IS NOT NULL;

-- ============================================================
-- 4. MIGRATE DATA: Link spec_groups to spec_group_types
-- ============================================================
UPDATE `spec_groups` sg
INNER JOIN `spec_group_types` sgt
  ON sg.`group_title_vi` = sgt.`group_title_vi`
SET sg.`group_type_id` = sgt.`group_type_id`
WHERE sg.`group_type_id` IS NULL AND sg.`group_title_vi` IS NOT NULL;

-- ============================================================
-- 5. For rows with NULL group_title_vi, assign to default group type
-- ============================================================
-- First check if a default group type exists, if not create it
INSERT IGNORE INTO `spec_group_types` (`group_title_vi`, `group_title_en`)
VALUES ('Default Group', 'Default Group');

-- Update any remaining NULL group_type_id rows to the default
UPDATE `spec_groups`
SET `group_type_id` = (
  SELECT `group_type_id` FROM `spec_group_types` 
  WHERE `group_title_vi` = 'Default Group' 
  LIMIT 1
)
WHERE `group_type_id` IS NULL;

-- ============================================================
-- 6. ADD FOREIGN KEY CONSTRAINT (if not already present)
-- ============================================================
-- First, remove old FK if it exists with a different name
ALTER TABLE `spec_groups` 
DROP FOREIGN KEY IF EXISTS `fk_spec_groups_group_type_id`,
DROP FOREIGN KEY IF EXISTS `spec_groups_group_type_id_foreign_idx`;

-- Add the FK constraint
ALTER TABLE `spec_groups`
ADD CONSTRAINT `fk_spec_groups_group_type_id`
  FOREIGN KEY (`group_type_id`)
  REFERENCES `spec_group_types` (`group_type_id`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

-- ============================================================
-- 7. VERIFY: Check the migration results
-- ============================================================
-- SELECT COUNT(*) as total_spec_groups, 
--        COUNT(group_type_id) as with_group_type,
--        COUNT(CASE WHEN group_type_id IS NULL THEN 1 END) as null_group_type
-- FROM `spec_groups`;
