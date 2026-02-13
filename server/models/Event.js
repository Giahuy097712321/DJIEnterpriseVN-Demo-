const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  // TIÊU ĐỀ / TITLE
  titleEn: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'title_en'
  },

  titleVi: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'title_vi'
  },

  // MÔ TẢ / DESCRIPTION
  descriptionEn: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'description_en'
  },

  descriptionVi: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'description_vi'
  },

  // NỘI DUNG / CONTENT
  contentEn: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    field: 'content_en'
  },

  contentVi: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    field: 'content_vi'
  },

  // ẢNH / IMAGE
  image: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // LOẠI SỰ KIỆN / EVENT TYPE
  eventType: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'In-Person, Virtual, Hybrid',
    field: 'event_type'
  },

  // NGÀNH / INDUSTRY
  industryEn: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'industry_en'
  },

  industryVi: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'industry_vi'
  },

  // KHU VỰC / REGION
  regionEn: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'region_en'
  },

  regionVi: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'region_vi'
  },

  // NGÀY BẮT ĐẦU / START DATE
  startDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'start_date'
  },

  // NGÀY KẾT THÚC / END DATE
  endDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'end_date'
  },

  // GIỜ BẮT ĐẦU / START TIME
  startTime: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Time in HH:MM format',
    field: 'start_time'
  },

  // ĐỊA ĐIỂM / LOCATION
  locationEn: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'location_en'
  },

  locationVi: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'location_vi'
  },

  // ĐỊA CHỈ / VENUE
  venueEn: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'venue_en'
  },

  venueVi: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'venue_vi'
  },

  // ĐƯỜNG DẪN ĐĂNG KÝ / REGISTRATION URL
  registrationUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'registration_url'
  },

  // NỔI BẬT / IS FEATURED
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_featured'
  },

  // HOẠT ĐỘNG / IS ACTIVE
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },

  // NGÀY TẠO / CREATED AT
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },

  // NGÀY CẬP NHẬT / UPDATED AT
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'events',
  timestamps: true,
  underscored: true
});

module.exports = Event;
