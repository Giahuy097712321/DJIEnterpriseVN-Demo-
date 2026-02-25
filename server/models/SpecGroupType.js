const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SpecGroupType = sequelize.define(
  "SpecGroupType",
  {
    group_type_id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    group_title_vi: { 
      type: DataTypes.STRING(255), 
      allowNull: false,
  
    },
    group_title_en: { 
      type: DataTypes.STRING(255), 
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
    tableName: "spec_group_types",
    timestamps: true,
  }
);

module.exports = SpecGroupType;
