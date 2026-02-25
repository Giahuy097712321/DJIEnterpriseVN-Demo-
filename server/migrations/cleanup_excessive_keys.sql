-- Migration: Clean up excessive keys (MySQL 64-key limit)
-- Purpose: Drop unnecessary non-unique indexes to stay under the 64-key limit
-- The UNIQUE constraint on group_title_vi/spec_title_vi automatically creates an index,
-- so explicit KEY definitions on the same column are redundant and wasteful

-- Attempt to drop redundant indexes (ignoring errors if they don't exist)
-- This allows the tables to exist with fewer indexes

-- For spec_group_types table:
-- The table may have accumulated multiple indexes from migration attempts
-- We'll drop the redundant ones, keeping only the UNIQUE constraint
ALTER TABLE `spec_group_types` DROP INDEX IF EXISTS `group_title_vi`;

-- For spec_item_types table:
ALTER TABLE `spec_item_types` DROP INDEX IF EXISTS `spec_title_vi`;
