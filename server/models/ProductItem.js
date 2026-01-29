const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const ProductCategory = require('./ProductCategory');

const ProductItem = sequelize.define('ProductItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false }, // Ví dụ: "DJI Matrice 350 RTK"
  link: { type: DataTypes.STRING, allowNull: true }, // Đường dẫn (slug hoặc full url)
  categoryId: { type: DataTypes.INTEGER, allowNull: false },
  order: { type: DataTypes.INTEGER, defaultValue: 0 }
}, {
  tableName: 'ProductItems',
  timestamps: false
});

// Thiết lập mối quan hệ: Một danh mục có nhiều sản phẩm con
ProductCategory.hasMany(ProductItem, { foreignKey: 'categoryId', as: 'items' });
ProductItem.belongsTo(ProductCategory, { foreignKey: 'categoryId', as: 'category' });

module.exports = ProductItem;