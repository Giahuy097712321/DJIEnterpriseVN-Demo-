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
  // --- CÁC CỘT QUAN TRỌNG VỪA THÊM ---
  slug: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT, // Dùng TEXT cho nội dung dài
    allowNull: true
  },
  heroImage: {
    type: DataTypes.STRING(500), // Ảnh bìa lớn
    allowNull: true
  },
  image: {
    type: DataTypes.STRING(500), // Ảnh nhỏ (thumbnail)
    allowNull: true
  },
  // ------------------------------------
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
  }
}, {
  tableName: 'Industries',
  timestamps: false 
});

// Thiết lập mối quan hệ
Industry.hasMany(Industry, { as: 'children', foreignKey: 'parentId' });
Industry.belongsTo(Industry, { as: 'parent', foreignKey: 'parentId' });

module.exports = Industry;