// server/models/ProductItem.js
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
    image: { type: DataTypes.TEXT, allowNull: true }, // THÊM DÒNG NÀY ĐỂ ĐỒNG BỘ DB
    categoryId: { type: DataTypes.INTEGER, allowNull: false },
    order: { type: DataTypes.INTEGER, defaultValue: 0 },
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
