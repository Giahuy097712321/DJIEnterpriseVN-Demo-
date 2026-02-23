const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SpecItem = sequelize.define(
  "SpecItem",
  {
    spec_id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    group_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false 
    },
    spec_title: { 
      type: DataTypes.STRING(255), 
      allowNull: false 
    },
    spec_value: { 
      type: DataTypes.TEXT, 
      allowNull: true 
    },
    sort_order: { 
      type: DataTypes.INTEGER, 
      defaultValue: 0 
    },
  },
  {
    tableName: "spec_items",
    timestamps: false,
  }
);

module.exports = SpecItem;
