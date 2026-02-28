-- Migration: Create product_nav_links table
CREATE TABLE IF NOT EXISTS product_nav_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  link_type ENUM('product', 'custom') NOT NULL DEFAULT 'custom',
  target_product_id INT NULL,
  label_vi VARCHAR(255) NULL,
  label_en VARCHAR(255) NULL,
  url VARCHAR(500) NULL,
  sort_order INT DEFAULT 0,
  button_style ENUM('link', 'cta') NOT NULL DEFAULT 'link',
  open_new_tab TINYINT(1) DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product_id (product_id),
  INDEX idx_target_product_id (target_product_id)
) ENGINE=InnoDB;
