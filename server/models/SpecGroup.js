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
    group_type_id: { 
      type: DataTypes.INTEGER, 
      allowNull: true,
      references: {
        model: 'spec_group_types',
        key: 'group_type_id'
      }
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
    tableName: "spec_groups",
    timestamps: false,
  }
);

module.exports = SpecGroup;
