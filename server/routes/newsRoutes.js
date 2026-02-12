const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const News = require('../models/News');

/**
 * ==================================================
 * GET ALL NEWS (PUBLIC) - Lấy tin tức công khai
 * GET /api/news
 * ==================================================
 */
router.get('/', async (req, res) => {
  try {
    const { category, limit = 10, offset = 0 } = req.query;
    
    const where = { isActive: true };
    if (category && category !== 'all') {
      where.category = category;
    }

    const { count, rows } = await News.findAndCountAll({
      where,
      order: [['isFeatured', 'DESC'], ['publishDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: rows,
      total: count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách tin tức',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET NEWS BY ID (PUBLIC)
 * GET /api/news/:id
 * ==================================================
 */
router.get('/:id', async (req, res) => {
  try {
    const news = await News.findByPk(req.params.id);
    
    if (!news || !news.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Tin tức không tìm thấy'
      });
    }

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tin tức',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET ALL NEWS (ADMIN)
 * GET /api/news/admin/list
 * ==================================================
 */
router.get('/admin/list', async (req, res) => {
  try {
    const { category, search, limit = 20, offset = 0 } = req.query;
    
    const where = {};
    if (category && category !== 'all') {
      where.category = category;
    }
    if (search) {
      where[Op.or] = [
        { titleEn: { [Op.like]: `%${search}%` } },
        { titleVi: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await News.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: rows,
      total: count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách tin tức',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET NEWS BY ID (ADMIN) - Lấy chi tiết tin tức cho admin
 * GET /api/news/admin/detail/:id
 * ==================================================
 */
router.get('/admin/detail/:id', async (req, res) => {
  try {
    const news = await News.findByPk(req.params.id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'Tin tức không tìm thấy'
      });
    }

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết tin tức',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * CREATE NEWS
 * POST /api/news/admin
 * ==================================================
 */
router.post('/admin', async (req, res) => {
  try {
    const {
      titleEn, titleVi,
      descriptionEn, descriptionVi,
      contentEn, contentVi,
      image, category, publishDate, isFeatured
    } = req.body;

    if (!titleEn || !titleVi) {
      return res.status(400).json({
        success: false,
        message: 'Tiêu đề tiếng Anh và tiếng Việt là bắt buộc'
      });
    }

    const news = await News.create({
      titleEn,
      titleVi,
      descriptionEn,
      descriptionVi,
      contentEn,
      contentVi,
      image,
      category: category || 'all',
      publishDate: publishDate || new Date(),
      isFeatured: isFeatured || false,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo tin tức thành công',
      data: news
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo tin tức',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * UPDATE NEWS
 * PUT /api/news/admin/:id
 * ==================================================
 */
router.put('/admin/:id', async (req, res) => {
  try {
    const news = await News.findByPk(req.params.id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'Tin tức không tìm thấy'
      });
    }

    const {
      titleEn, titleVi,
      descriptionEn, descriptionVi,
      contentEn, contentVi,
      image, category, publishDate, isFeatured, isActive
    } = req.body;

    await news.update({
      titleEn: titleEn !== undefined ? titleEn : news.titleEn,
      titleVi: titleVi !== undefined ? titleVi : news.titleVi,
      descriptionEn: descriptionEn !== undefined ? descriptionEn : news.descriptionEn,
      descriptionVi: descriptionVi !== undefined ? descriptionVi : news.descriptionVi,
      contentEn: contentEn !== undefined ? contentEn : news.contentEn,
      contentVi: contentVi !== undefined ? contentVi : news.contentVi,
      image: image !== undefined ? image : news.image,
      category: category || news.category,
      publishDate: publishDate || news.publishDate,
      isFeatured: isFeatured !== undefined ? isFeatured : news.isFeatured,
      isActive: isActive !== undefined ? isActive : news.isActive
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật tin tức thành công',
      data: news
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật tin tức',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * DELETE NEWS
 * DELETE /api/news/admin/:id
 * ==================================================
 */
router.delete('/admin/:id', async (req, res) => {
  try {
    const news = await News.findByPk(req.params.id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'Tin tức không tìm thấy'
      });
    }

    await news.destroy();

    res.status(200).json({
      success: true,
      message: 'Xóa tin tức thành công'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa tin tức',
      error: err.message
    });
  }
});

module.exports = router;
