-- Add show_compare_button column to ProductItems
-- Controls whether the "Compare" button is displayed on a product's detail page

ALTER TABLE ProductItems
ADD COLUMN IF NOT EXISTS show_compare_button TINYINT(1) NOT NULL DEFAULT 1;

-- Add index for filtering
CREATE INDEX IF NOT EXISTS idx_product_items_show_compare_button ON ProductItems(show_compare_button);
