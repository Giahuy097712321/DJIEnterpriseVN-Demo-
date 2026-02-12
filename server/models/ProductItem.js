const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const ProductCategory = require("./ProductCategory");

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
    
    // --- [BỔ SUNG ĐOẠN NÀY] ---
    layout_data: {
      type: DataTypes.JSON, // MySQL lưu JSON cấu trúc trang web
      allowNull: true,
      defaultValue: [] // Mặc định là mảng rỗng
    }
    // --------------------------
  },
  {
    tableName: "ProductItems",
    timestamps: false,
  },
);

ProductCategory.hasMany(ProductItem, { foreignKey: "categoryId", as: "items" });
ProductItem.belongsTo(ProductCategory, {
  foreignKey: "categoryId",
  as: "category",
});

module.exports = ProductItem;