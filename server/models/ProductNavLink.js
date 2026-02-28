const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ProductNavLink = sequelize.define(
  "ProductNavLink",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    // Sản phẩm sở hữu navbar này
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    // Loại link: 'product' (link đến sản phẩm khác) hoặc 'custom' (link tùy chỉnh)
    link_type: {
      type: DataTypes.ENUM("product", "custom", "comparison"),
      allowNull: false,
      defaultValue: "custom",
    },
    // Nếu link_type = 'product', lưu ID sản phẩm đích
    target_product_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    // Nếu link_type = 'comparison', lưu ID comparison group
    comparison_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    // Tên hiển thị (VI)
    label_vi: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    // Tên hiển thị (EN)
    label_en: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    // URL tùy chỉnh (cho link_type = 'custom')
    url: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    // Thứ tự hiển thị
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    // Kiểu nút: 'link' (bình thường) hoặc 'cta' (nút nổi bật như Buy Now, Contact Us)
    button_style: {
      type: DataTypes.ENUM("link", "cta"),
      allowNull: false,
      defaultValue: "link",
    },
    // Mở link trong tab mới
    open_new_tab: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "product_nav_links",
    timestamps: true,
  }
);

module.exports = ProductNavLink;
