const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserStoreCategory = sequelize.define('UserStoreCategory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  nameEn: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'name_en'
  },

  nameVi: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'name_vi'
  },

  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'user_store_categories',
  timestamps: true,
  underscored: true
});

module.exports = UserStoreCategory;
