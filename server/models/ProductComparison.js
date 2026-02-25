const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ProductComparison = sequelize.define(
  "ProductComparison",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    comparable_product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "product_comparisons",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      {
        unique: true,
        fields: ["product_id", "comparable_product_id"],
      },
    ],
  }
);

module.exports = ProductComparison;
