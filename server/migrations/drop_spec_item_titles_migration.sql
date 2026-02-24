-- Migration: Drop spec_title_vi and spec_title_en from spec_items
-- Reason: Data has been migrated to spec_item_types via spec_item_type_id

ALTER TABLE `spec_items`
DROP COLUMN IF EXISTS `spec_title_vi`,
DROP COLUMN IF EXISTS `spec_title_en`;

-- Verify: spec_items now has: spec_id, group_id, spec_item_type_id, spec_value_vi, spec_value_en, sort_order
