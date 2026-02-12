const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ecosystem = sequelize.define('Ecosystem', {
  name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Ecosystem;