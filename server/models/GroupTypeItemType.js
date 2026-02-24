const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const GroupTypeItemType = sequelize.define(
  "GroupTypeItemType",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    group_type_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "spec_group_types",
        key: "group_type_id",
      },
    },
    spec_item_type_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "spec_item_types",
        key: "spec_item_type_id",
      },
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "group_type_item_types",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["group_type_id", "spec_item_type_id"],
      },
    ],
  }
);

module.exports = GroupTypeItemType;
