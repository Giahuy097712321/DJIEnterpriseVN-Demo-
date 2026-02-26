-- Add parent_product_id column to comparison_groups
-- Links a comparison group to a "series" product that acts as its parent/container

ALTER TABLE comparison_groups
ADD COLUMN IF NOT EXISTS parent_product_id INT NULL DEFAULT NULL;

-- Add index for lookups
CREATE INDEX IF NOT EXISTS idx_comparison_groups_parent_product ON comparison_groups(parent_product_id);
