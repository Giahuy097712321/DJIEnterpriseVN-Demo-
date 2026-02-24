-- Migration: Drop group_title_vi and group_title_en from spec_groups
-- Lý do: Dữ liệu đã được lưu trong spec_group_types via group_type_id

ALTER TABLE `spec_groups`
DROP COLUMN `group_title_vi`,
DROP COLUMN `group_title_en`;

-- Verify: spec_groups chỉ còn: group_id, product_id, group_type_id, sort_order
