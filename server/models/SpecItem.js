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
    spec_title_vi: { 
      type: DataTypes.STRING(255), 
      allowNull: false 
    },
    spec_title_en: { 
      type: DataTypes.STRING(255), 
      allowNull: true 
    },
    spec_value_vi: { 
      type: DataTypes.TEXT, 
      allowNull: true 
    },
    spec_value_en: { 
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
