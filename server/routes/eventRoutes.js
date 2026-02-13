const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { Op } = require('sequelize');

/**
 * Helper function to format event data based on language
 */
const formatEventData = (event, lang = 'en') => {
  if (!event) return null;
  
  const formatted = {
    id: event.id,
    title: lang === 'vi' ? event.titleVi : event.titleEn,
    description: lang === 'vi' ? event.descriptionVi : event.descriptionEn,
    content: lang === 'vi' ? event.contentVi : event.contentEn,
    image: event.image,
    eventType: event.eventType,
    industry: lang === 'vi' ? event.industryVi : event.industryEn,
    region: lang === 'vi' ? event.regionVi : event.regionEn,
    startDate: event.startDate,
    startTime: event.startTime,
    location: lang === 'vi' ? event.locationVi : event.locationEn,
    registrationUrl: event.registrationUrl,
    isFeatured: event.isFeatured,
    isActive: event.isActive,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt
  };
  
  return formatted;
};

const formatEventsArray = (events, lang = 'en') => {
  return events.map(event => formatEventData(event, lang));
};

/**
 * ==================================================
 * GET ALL EVENTS (PUBLIC) - Lấy danh sách sự kiện công khai
 * GET /api/events?lang=en&eventType=&industry=&region=&sort=upcoming
 * ==================================================
 */
router.get('/', async (req, res) => {
  const { 
    lang = 'en',
    eventType, 
    industry, 
    region, 
    limit = 10, 
    offset = 0,
    sort = 'all', // upcoming, past, all (default: all)
    includeInactive = false // false: only active events, true: all events
  } = req.query;

  try {
    
    const where = {};
    
    // Only filter by isActive if not explicitly requesting all events
    if (includeInactive !== 'true') {
      where.isActive = true;
    }
    
    // Filter by event type
    if (eventType && eventType !== 'all') {
      where.eventType = eventType;
    }
    
    // Filter by industry (need to handle both EN and VI)
    if (industry && industry !== 'all') {
      where[Op.or] = [
        { industryEn: industry },
        { industryVi: industry }
      ];
    }
    
    // Filter by region (need to handle both EN and VI)
    if (region && region !== 'all') {
      // Only set Op.or if it doesn't exist yet
      if (!where[Op.or]) {
        where[Op.or] = [
          { regionEn: region },
          { regionVi: region }
        ];
      }
    }
    
    // Filter by date (upcoming, past, or all)
    const now = new Date();
    if (sort === 'upcoming') {
      where.startDate = { [Op.gte]: now };
    } else if (sort === 'past') {
      where.startDate = { [Op.lt]: now };
    }
    // If sort === 'all', no date filtering applied

    const { count, rows } = await Event.findAndCountAll({
      where,
      order: [['id', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: formatEventsArray(rows, lang),
      total: count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: lang === 'vi' ? 'Không thể lấy danh sách sự kiện' : 'Cannot get events list',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET EVENT BY ID (PUBLIC)
 * GET /api/events/:id?lang=en
 * ==================================================
 */
router.get('/:id', async (req, res) => {
  const { lang = 'en', includeInactive = false, raw = false } = req.query;

  try {
    
    const where = {};
    // Only filter isActive if not explicitly requesting inactive events
    if (includeInactive !== 'true') {
      where.isActive = true;
    }
    
    const event = await Event.findByPk(req.params.id, { where });
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: lang === 'vi' ? 'Sự kiện không tìm thấy' : 'Event not found'
      });
    }

    // If raw=true, return all bilingual fields (for admin edit)
    // Otherwise, return formatted data (for public view)
    const responseData = raw === 'true' ? event : formatEventData(event, lang);

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: lang === 'vi' ? 'Không thể lấy chi tiết sự kiện' : 'Cannot get event details',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET FEATURED EVENTS
 * GET /api/events/featured/list?lang=en
 * ==================================================
 */
router.get('/featured/list', async (req, res) => {
  const { lang = 'en' } = req.query;

  try {
    const now = new Date();
    
    const events = await Event.findAll({
      where: {
        isActive: true,
        isFeatured: true,
        startDate: { [Op.gte]: now }
      },
      order: [['id', 'ASC']],
      limit: 5
    });

    res.status(200).json({
      success: true,
      data: formatEventsArray(events, lang)
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: lang === 'vi' ? 'Không thể lấy danh sách sự kiện nổi bật' : 'Cannot get featured events',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET UPCOMING EVENTS COUNT
 * GET /api/events/count/upcoming
 * ==================================================
 */
router.get('/count/upcoming', async (req, res) => {
  try {
    const now = new Date();
    const count = await Event.count({
      where: {
        isActive: true,
        startDate: { [Op.gte]: now }
      }
    });

    res.status(200).json({
      success: true,
      count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Cannot get upcoming events count',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * CREATE EVENT (ADMIN/PROTECTED) - Tạo sự kiện mới
 * POST /api/events
 * Body: {
 *   titleEn, titleVi,
 *   descriptionEn, descriptionVi,
 *   contentEn, contentVi,
 *   image,
 *   eventType,
 *   industryEn, industryVi,
 *   regionEn, regionVi,
 *   startDate, endDate,
 *   locationEn, locationVi,
 *   venueEn, venueVi,
 *   registrationUrl,
 *   isFeatured, isActive
 * }
 * ==================================================
 */
router.post('/', async (req, res) => {
  try {
    const {
      titleEn,
      titleVi,
      descriptionEn,
      descriptionVi,
      contentEn,
      contentVi,
      image,
      eventType,
      industryEn,
      industryVi,
      regionEn,
      regionVi,
      startDate,
      startTime,
      endDate,
      locationEn,
      locationVi,
      venueEn,
      venueVi,
      registrationUrl,
      isFeatured,
      isActive
    } = req.body;

    // Validate required fields
    if (!titleEn || !titleVi || !eventType || !startDate) {
      return res.status(400).json({
        success: false,
        message: 'Title (EN/VI), event type, and start date are required'
      });
    }

    const event = await Event.create({
      titleEn,
      titleVi,
      descriptionEn,
      descriptionVi,
      contentEn,
      contentVi,
      image,
      eventType,
      industryEn,
      industryVi,
      regionEn,
      regionVi,
      startDate,
      startTime,
      endDate,
      locationEn,
      locationVi,
      venueEn,
      venueVi,
      registrationUrl,
      isFeatured: isFeatured || false,
      isActive: isActive !== false
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Cannot create event',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * UPDATE EVENT (ADMIN/PROTECTED)
 * PUT /api/events/:id
 * ==================================================
 */
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const {
      titleEn,
      titleVi,
      descriptionEn,
      descriptionVi,
      contentEn,
      contentVi,
      image,
      eventType,
      industryEn,
      industryVi,
      regionEn,
      regionVi,
      startDate,
      startTime,
      endDate,
      locationEn,
      locationVi,
      venueEn,
      venueVi,
      registrationUrl,
      isFeatured,
      isActive
    } = req.body;

    await event.update({
      titleEn: titleEn || event.titleEn,
      titleVi: titleVi || event.titleVi,
      descriptionEn: descriptionEn !== undefined ? descriptionEn : event.descriptionEn,
      descriptionVi: descriptionVi !== undefined ? descriptionVi : event.descriptionVi,
      contentEn: contentEn !== undefined ? contentEn : event.contentEn,
      contentVi: contentVi !== undefined ? contentVi : event.contentVi,
      image: image !== undefined ? image : event.image,
      eventType: eventType || event.eventType,
      industryEn: industryEn !== undefined ? industryEn : event.industryEn,
      industryVi: industryVi !== undefined ? industryVi : event.industryVi,
      regionEn: regionEn !== undefined ? regionEn : event.regionEn,
      regionVi: regionVi !== undefined ? regionVi : event.regionVi,
      startDate: startDate || event.startDate,
      startTime: startTime !== undefined ? startTime : event.startTime,
      endDate: endDate !== undefined ? endDate : event.endDate,
      locationEn: locationEn !== undefined ? locationEn : event.locationEn,
      locationVi: locationVi !== undefined ? locationVi : event.locationVi,
      venueEn: venueEn !== undefined ? venueEn : event.venueEn,
      venueVi: venueVi !== undefined ? venueVi : event.venueVi,
      registrationUrl: registrationUrl !== undefined ? registrationUrl : event.registrationUrl,
      isFeatured: isFeatured !== undefined ? isFeatured : event.isFeatured,
      isActive: isActive !== undefined ? isActive : event.isActive
    });

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Cannot update event',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * DELETE EVENT (ADMIN/PROTECTED)
 * DELETE /api/events/:id
 * ==================================================
 */
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    await event.destroy();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Cannot delete event',
      error: err.message
    });
  }
});

module.exports = router;
