-- Thêm 'comparison' vào ENUM link_type và thêm cột comparison_group_id
ALTER TABLE product_nav_links 
  MODIFY COLUMN link_type ENUM('product', 'custom', 'comparison') NOT NULL DEFAULT 'custom';

ALTER TABLE product_nav_links 
  ADD COLUMN comparison_group_id INT NULL DEFAULT NULL AFTER target_product_id;
