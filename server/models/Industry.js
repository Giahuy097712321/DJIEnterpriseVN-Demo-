const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Industry = sequelize.define('Industry', {
  key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  image: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  path: {
    type: DataTypes.STRING(255),
    allowNull: false
  }
}, {
  tableName: 'industries',
  timestamps: true
});

module.exports = Industry;
