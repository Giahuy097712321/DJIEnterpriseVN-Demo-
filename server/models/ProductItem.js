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
  },
  {
    tableName: "ProductItems",
    timestamps: false,
  },
);

module.exports = ProductItem;
