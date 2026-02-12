const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const EcosystemCardTranslation = sequelize.define(
  "EcosystemCardTranslation",
  {
    group_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    ecosystem_card_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    language_code: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: DataTypes.TEXT,
  },
  {
    tableName: "ecosystem_card_translations",
    underscored: true,
  }
);

module.exports = EcosystemCardTranslation;
