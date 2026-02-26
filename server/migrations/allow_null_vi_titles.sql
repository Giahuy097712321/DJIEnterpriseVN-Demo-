-- Migration: Allow NULL for VI title columns
-- This allows users to enter only English names without Vietnamese

ALTER TABLE `spec_item_types` MODIFY COLUMN `spec_title_vi` VARCHAR(255) NULL;
ALTER TABLE `spec_group_types` MODIFY COLUMN `group_title_vi` VARCHAR(255) NULL;
