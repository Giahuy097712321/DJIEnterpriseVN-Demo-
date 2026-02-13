const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const LearningCenter = require('../models/LearningCenter');

/**
 * ==================================================
 * GET ALL LEARNING CENTERS (PUBLIC)
 * GET /api/learning-centers
 * ==================================================
 */
router.get('/', async (req, res) => {
  try {
    const { category, search, limit = 50, offset = 0 } = req.query;

    const where = { isActive: true };
    if (category && category !== 'all') {
      where.category = category;
    }
    if (search) {
      where[Op.or] = [
        { titleEn: { [Op.like]: `%${search}%` } },
        { titleVi: { [Op.like]: `%${search}%` } },
        { descriptionEn: { [Op.like]: `%${search}%` } },
        { descriptionVi: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await LearningCenter.findAndCountAll({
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
      message: 'Không thể lấy danh sách learning centers',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET LEARNING CENTER CATEGORIES (PUBLIC) - distinct categories
 * GET /api/learning-centers/categories
 * ==================================================
 */
router.get('/categories', async (req, res) => {
  try {
    const learningCenters = await LearningCenter.findAll({
      attributes: ['category'],
      where: { isActive: true },
      group: ['category']
    });
    const categories = learningCenters.map(b => b.category).filter(Boolean);
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi lấy danh mục', error: err.message });
  }
});

/**
 * ==================================================
 * GET LEARNING CENTER BY ID (PUBLIC)
 * GET /api/learning-centers/:id
 * ==================================================
 */
router.get('/:id', async (req, res) => {
  try {
    const learningCenter = await LearningCenter.findByPk(req.params.id);

    if (!learningCenter || !learningCenter.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Learning center không tìm thấy'
      });
    }

    // Also fetch related learning centers (same category, exclude current)
    const related = await LearningCenter.findAll({
      where: {
        category: learningCenter.category,
        id: { [Op.ne]: learningCenter.id },
        isActive: true
      },
      limit: 3,
      order: [['publishDate', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: learningCenter,
      related
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy learning center',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET ALL LEARNING CENTERS (ADMIN)
 * GET /api/learning-centers/admin/list
 * ==================================================
 */
router.get('/admin/list', async (req, res) => {
  try {
    const { category, search, limit = 1000, offset = 0 } = req.query;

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

    const { count, rows } = await LearningCenter.findAndCountAll({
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
      message: 'Lỗi khi lấy danh sách learning centers',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET LEARNING CENTER BY ID (ADMIN)
 * GET /api/learning-centers/admin/detail/:id
 * ==================================================
 */
router.get('/admin/detail/:id', async (req, res) => {
  try {
    const learningCenter = await LearningCenter.findByPk(req.params.id);

    if (!learningCenter) {
      return res.status(404).json({
        success: false,
        message: 'Learning center không tìm thấy'
      });
    }

    res.status(200).json({
      success: true,
      data: learningCenter
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết learning center',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * CREATE LEARNING CENTER
 * POST /api/learning-centers/admin
 * ==================================================
 */
router.post('/admin', async (req, res) => {
  try {
    const {
      titleEn, titleVi,
      descriptionEn, descriptionVi,
      contentEn, contentVi,
      image, category, authorEn, authorVi,
      publishDate, isFeatured
    } = req.body;

    if (!titleEn || !titleVi) {
      return res.status(400).json({
        success: false,
        message: 'Tiêu đề tiếng Anh và tiếng Việt là bắt buộc'
      });
    }

    const learningCenter = await LearningCenter.create({
      titleEn,
      titleVi,
      descriptionEn,
      descriptionVi,
      contentEn,
      contentVi,
      image,
      category: category || 'General',
      authorEn: authorEn || 'DJI Enterprise',
      authorVi: authorVi || 'DJI Enterprise',
      publishDate: publishDate || new Date(),
      isFeatured: isFeatured || false,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo learning center thành công',
      data: learningCenter
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo learning center',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * UPDATE LEARNING CENTER
 * PUT /api/learning-centers/admin/:id
 * ==================================================
 */
router.put('/admin/:id', async (req, res) => {
  try {
    const learningCenter = await LearningCenter.findByPk(req.params.id);

    if (!learningCenter) {
      return res.status(404).json({
        success: false,
        message: 'Learning center không tìm thấy'
      });
    }

    const {
      titleEn, titleVi,
      descriptionEn, descriptionVi,
      contentEn, contentVi,
      image, category, authorEn, authorVi,
      publishDate, isFeatured, isActive
    } = req.body;

    await learningCenter.update({
      titleEn: titleEn !== undefined ? titleEn : learningCenter.titleEn,
      titleVi: titleVi !== undefined ? titleVi : learningCenter.titleVi,
      descriptionEn: descriptionEn !== undefined ? descriptionEn : learningCenter.descriptionEn,
      descriptionVi: descriptionVi !== undefined ? descriptionVi : learningCenter.descriptionVi,
      contentEn: contentEn !== undefined ? contentEn : learningCenter.contentEn,
      contentVi: contentVi !== undefined ? contentVi : learningCenter.contentVi,
      image: image !== undefined ? image : learningCenter.image,
      category: category || learningCenter.category,
      authorEn: authorEn !== undefined ? authorEn : learningCenter.authorEn,
      authorVi: authorVi !== undefined ? authorVi : learningCenter.authorVi,
      publishDate: publishDate || learningCenter.publishDate,
      isFeatured: isFeatured !== undefined ? isFeatured : learningCenter.isFeatured,
      isActive: isActive !== undefined ? isActive : learningCenter.isActive
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật learning center thành công',
      data: learningCenter
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật learning center',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * DELETE LEARNING CENTER
 * DELETE /api/learning-centers/admin/:id
 * ==================================================
 */
router.delete('/admin/:id', async (req, res) => {
  try {
    const learningCenter = await LearningCenter.findByPk(req.params.id);

    if (!learningCenter) {
      return res.status(404).json({
        success: false,
        message: 'Learning center không tìm thấy'
      });
    }

    await learningCenter.destroy();

    res.status(200).json({
      success: true,
      message: 'Xóa learning center thành công'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa learning center',
      error: err.message
    });
  }
});

module.exports = router;