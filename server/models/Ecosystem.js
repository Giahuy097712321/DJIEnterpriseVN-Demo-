const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ecosystem = sequelize.define('Ecosystem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false }, // Ví dụ: "DJI Developer"
  description: { type: DataTypes.STRING, allowNull: true },
  link: { type: DataTypes.STRING, allowNull: true },
  order: { type: DataTypes.INTEGER, defaultValue: 0 }
}, {
  tableName: 'Ecosystems',
  timestamps: false
});

module.exports = Ecosystem;