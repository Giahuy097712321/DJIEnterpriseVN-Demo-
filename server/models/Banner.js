const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Banner = sequelize.define('Banner', {
  key: {
    type: DataTypes.STRING,
    allowNull: false
  },

  bgImage: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'bg_image'
  },

  bannerLink: {
    type: DataTypes.STRING,
    field: 'banner_link'
  },

  primaryButtonText: {
    type: DataTypes.STRING,
    defaultValue: 'Watch Video',
    field: 'primary_button_text'
  },

  primaryButtonLink: {
    type: DataTypes.STRING,
    field: 'primary_button_link'
  },

  secondaryButtonText: {
    type: DataTypes.STRING,
    defaultValue: 'Learn More',
    field: 'secondary_button_text'
  },

  secondaryButtonLink: {
    type: DataTypes.STRING,
    field: 'secondary_button_link'
  },

  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'banners',
  underscored: true
});

module.exports = Banner;
