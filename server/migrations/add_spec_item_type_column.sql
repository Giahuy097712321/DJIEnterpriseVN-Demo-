-- Simplified migration to add spec_item_type_id to spec_items table

-- 1. CREATE spec_item_types TABLE IF NOT EXISTS
CREATE TABLE IF NOT EXISTS `spec_item_types` (
  `spec_item_type_id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `spec_title_vi` VARCHAR(255) NOT NULL UNIQUE,
  `spec_title_en` VARCHAR(255),
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `spec_title_vi` (`spec_title_vi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. ADD COLUMN: spec_item_type_id to spec_items (if not exists)
ALTER TABLE `spec_items`
ADD COLUMN IF NOT EXISTS `spec_item_type_id` INT DEFAULT NULL AFTER `group_id`;

-- 3. Ensure default item type exists
INSERT IGNORE INTO `spec_item_types` (`spec_title_vi`, `spec_title_en`)
VALUES ('Default Item', 'Default Item');
