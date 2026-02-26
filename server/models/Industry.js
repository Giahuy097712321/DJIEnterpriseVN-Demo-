const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Industry = sequelize.define('Industry', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT, 
    allowNull: true
  },
  heroImage: {
    type: DataTypes.STRING(500), 
    allowNull: true
  },
  image: {
    type: DataTypes.STRING(500), 
    allowNull: true
  },
  parentId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  level: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  footerLabel: {
    type: DataTypes.STRING,
    allowNull: true
  },
  footerLink: {
    type: DataTypes.STRING,
    allowNull: true
  },
  // 👇 ĐÂY LÀ DÒNG BẮT BUỘC PHẢI THÊM ĐỂ LẤY ĐƯỢC GIẢI PHÁP / ĐIỂM YẾU 👇
  content: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'Industries',
  timestamps: false 
});

// Thiết lập mối quan hệ
Industry.hasMany(Industry, { as: 'children', foreignKey: 'parentId' });
Industry.belongsTo(Industry, { as: 'parent', foreignKey: 'parentId' });

module.exports = Industry;