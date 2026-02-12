const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const EcosystemCard = sequelize.define(
  "EcosystemCard",
  {
    image_url: DataTypes.STRING,

    external_link: DataTypes.STRING,

    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "ecosystem_cards",
    underscored: true,
  }
);


const Translation = require("./EcosystemCardTranslation");

EcosystemCard.hasMany(Translation, {
  foreignKey: "ecosystem_card_id",
  as: "translations",
});

module.exports = EcosystemCard;
