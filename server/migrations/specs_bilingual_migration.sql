-- Migration: Cập nhật bảng spec_groups và spec_items hỗ trợ song ngữ (VI/EN)
-- Chạy migration này trên MySQL

-- =============================================
-- 1. CẬP NHẬT BẢNG spec_groups
-- =============================================

-- Đổi tên cột group_title -> group_title_vi
ALTER TABLE spec_groups CHANGE COLUMN group_title group_title_vi VARCHAR(255) NOT NULL;

-- Thêm cột group_title_en
ALTER TABLE spec_groups ADD COLUMN group_title_en VARCHAR(255) NULL AFTER group_title_vi;

-- =============================================
-- 2. CẬP NHẬT BẢNG spec_items
-- =============================================

-- Đổi tên cột spec_title -> spec_title_vi
ALTER TABLE spec_items CHANGE COLUMN spec_title spec_title_vi VARCHAR(255) NOT NULL;

-- Thêm cột spec_title_en
ALTER TABLE spec_items ADD COLUMN spec_title_en VARCHAR(255) NULL AFTER spec_title_vi;

-- Đổi tên cột spec_value -> spec_value_vi
ALTER TABLE spec_items CHANGE COLUMN spec_value spec_value_vi TEXT NULL;

-- Thêm cột spec_value_en
ALTER TABLE spec_items ADD COLUMN spec_value_en TEXT NULL AFTER spec_value_vi;
