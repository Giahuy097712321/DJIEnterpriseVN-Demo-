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
    spec_item_type_id: { 
      type: DataTypes.INTEGER, 
      allowNull: true,
      references: {
        model: 'spec_item_types',
        key: 'spec_item_type_id'
      }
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
    show_on_comparison: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    show_on_specs: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
  },
  {
    tableName: "spec_items",
    timestamps: false,
  }
);

module.exports = SpecItem;
