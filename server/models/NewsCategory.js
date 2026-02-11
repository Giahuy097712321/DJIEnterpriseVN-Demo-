const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NewsCategory = sequelize.define('NewsCategory', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  name: { 
    type: DataTypes.STRING(100), 
    allowNull: false,
    unique: true 
  },
  order: { 
    type: DataTypes.INTEGER, 
    defaultValue: 0 
  }
}, {
  tableName: 'NewsCategories',
  timestamps: false
});

module.exports = NewsCategory;
