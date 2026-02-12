const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const News = sequelize.define('News', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false
  },

  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  content: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },

  image: {
    type: DataTypes.STRING,
    allowNull: true
  },

  category: {
    type: DataTypes.STRING,
    allowNull: false
  },

  publishDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'publish_date'
  },

  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_featured'
  },

  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },

  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'News',
  timestamps: true,
  underscored: true
});

module.exports = News;
