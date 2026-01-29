const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductCategory = sequelize.define('ProductCategory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false }, // Ví dụ: "Drones", "Payloads"
  description: { type: DataTypes.STRING, allowNull: true },
  image: { type: DataTypes.STRING(500), allowNull: true },
  // Phân loại vị trí hiển thị: 'top' (hàng trên) hoặc 'bottom' (hàng dưới)
  row: { type: DataTypes.ENUM('top', 'bottom'), defaultValue: 'top' }, 
  order: { type: DataTypes.INTEGER, defaultValue: 0 }
}, {
  tableName: 'ProductCategories',
  timestamps: false
});

module.exports = ProductCategory;