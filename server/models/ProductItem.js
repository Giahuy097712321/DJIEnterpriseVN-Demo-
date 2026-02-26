const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ProductItem = sequelize.define(
  "ProductItem",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    link: { type: DataTypes.STRING, allowNull: true },
    series: { type: DataTypes.STRING, allowNull: true },
    image: { type: DataTypes.TEXT, allowNull: true },
    categoryId: { type: DataTypes.INTEGER, allowNull: false },
    order: { type: DataTypes.INTEGER, defaultValue: 0 },

    // --- BẮT BUỘC PHẢI CÓ DÒNG NÀY ---
    layout_data: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    // Hiển thị trên trang so sánh
    show_on_comparison: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    // Nhóm so sánh
    comparison_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
    // Sản phẩm chỉ dùng để so sánh (không hiển thị trên menu sản phẩm)
    comparison_only: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    // Hiển thị nút "So sánh" trên trang sản phẩm
    show_compare_button: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: "ProductItems",
    timestamps: false,
  },
);

module.exports = ProductItem;
