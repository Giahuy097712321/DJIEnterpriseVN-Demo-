const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SpecGroup = sequelize.define(
  "SpecGroup",
  {
    group_id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    product_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false 
    },
    group_title_vi: { 
      type: DataTypes.STRING(255), 
      allowNull: false 
    },
    group_title_en: { 
      type: DataTypes.STRING(255), 
      allowNull: true 
    },
    sort_order: { 
      type: DataTypes.INTEGER, 
      defaultValue: 0 
    },
  },
  {
    tableName: "spec_groups",
    timestamps: false,
  }
);

module.exports = SpecGroup;
