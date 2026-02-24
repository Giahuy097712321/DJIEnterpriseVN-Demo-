const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SpecItemType = sequelize.define(
  "SpecItemType",
  {
    spec_item_type_id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    spec_title_vi: { 
      type: DataTypes.STRING(255), 
      allowNull: false,
      unique: true
    },
    spec_title_en: { 
      type: DataTypes.STRING(255), 
      allowNull: true 
    },
    sort_order: { 
      type: DataTypes.INTEGER, 
      defaultValue: 0 
    },
  },
  {
    tableName: "spec_item_types",
    timestamps: true,
  }
);

module.exports = SpecItemType;
