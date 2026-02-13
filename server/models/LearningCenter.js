const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LearningCenter = sequelize.define('LearningCenter', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  // TIÊU ĐỀ / TITLE
  titleEn: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'title_en'
  },

  titleVi: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'title_vi'
  },

  // MÔ TẢ / DESCRIPTION
  descriptionEn: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'description_en'
  },

  descriptionVi: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'description_vi'
  },

  // NỘI DUNG / CONTENT
  contentEn: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    field: 'content_en'
  },

  contentVi: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    field: 'content_vi'
  },

  // ẢNH / IMAGE
  image: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // DANH MỤC / CATEGORY
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // TÁC GIẢ / AUTHOR
  authorEn: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'DJI Enterprise',
    field: 'author_en'
  },

  authorVi: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'DJI Enterprise',
    field: 'author_vi'
  },

  // NGÀY XUẤT BẢN / PUBLISH DATE
  publishDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'publish_date'
  },

  // NỔI BẬT / IS FEATURED
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_featured'
  },

  // HOẠT ĐỘNG / IS ACTIVE
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },

  // THỨ TỰ / ORDER
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'LearningCenters',
  timestamps: true,
  underscored: true
});

module.exports = LearningCenter;