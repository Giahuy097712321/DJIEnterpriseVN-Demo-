const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const UserStore = require('../models/UserStore');

/**
 * ==================================================
 * GET ALL USER STORES (PUBLIC)
 * GET /api/user-stores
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

    const { count, rows } = await UserStore.findAndCountAll({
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
      message: 'Không thể lấy danh sách user stores',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET USER STORE CATEGORIES (PUBLIC) - distinct categories
 * GET /api/user-stores/categories
 * ==================================================
 */
router.get('/categories', async (req, res) => {
  try {
    const userStores = await UserStore.findAll({
      attributes: ['category'],
      where: { isActive: true },
      group: ['category']
    });
    const categories = userStores.map(b => b.category).filter(Boolean);
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi lấy danh mục', error: err.message });
  }
});

/**
 * ==================================================
 * GET USER STORE BY ID (PUBLIC)
 * GET /api/user-stores/:id
 * ==================================================
 */
router.get('/:id', async (req, res) => {
  try {
    const userStore = await UserStore.findByPk(req.params.id);

    if (!userStore || !userStore.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User store không tìm thấy'
      });
    }

    // Also fetch related user stores (same category, exclude current)
    const related = await UserStore.findAll({
      where: {
        category: userStore.category,
        id: { [Op.ne]: userStore.id },
        isActive: true
      },
      limit: 3,
      order: [['publishDate', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: userStore,
      related
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy user store',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET ALL USER STORES (ADMIN)
 * GET /api/user-stores/admin/list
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

    const { count, rows } = await UserStore.findAndCountAll({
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
      message: 'Lỗi khi lấy danh sách user stores',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET USER STORE BY ID (ADMIN)
 * GET /api/user-stores/admin/detail/:id
 * ==================================================
 */
router.get('/admin/detail/:id', async (req, res) => {
  try {
    const userStore = await UserStore.findByPk(req.params.id);

    if (!userStore) {
      return res.status(404).json({
        success: false,
        message: 'User store không tìm thấy'
      });
    }

    res.status(200).json({
      success: true,
      data: userStore
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết user store',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * CREATE USER STORE
 * POST /api/user-stores/admin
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

    const userStore = await UserStore.create({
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
      message: 'Tạo user store thành công',
      data: userStore
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo user store',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * UPDATE USER STORE
 * PUT /api/user-stores/admin/:id
 * ==================================================
 */
router.put('/admin/:id', async (req, res) => {
  try {
    const userStore = await UserStore.findByPk(req.params.id);

    if (!userStore) {
      return res.status(404).json({
        success: false,
        message: 'User store không tìm thấy'
      });
    }

    const {
      titleEn, titleVi,
      descriptionEn, descriptionVi,
      contentEn, contentVi,
      image, category, authorEn, authorVi,
      publishDate, isFeatured, isActive
    } = req.body;

    await userStore.update({
      titleEn: titleEn !== undefined ? titleEn : userStore.titleEn,
      titleVi: titleVi !== undefined ? titleVi : userStore.titleVi,
      descriptionEn: descriptionEn !== undefined ? descriptionEn : userStore.descriptionEn,
      descriptionVi: descriptionVi !== undefined ? descriptionVi : userStore.descriptionVi,
      contentEn: contentEn !== undefined ? contentEn : userStore.contentEn,
      contentVi: contentVi !== undefined ? contentVi : userStore.contentVi,
      image: image !== undefined ? image : userStore.image,
      category: category || userStore.category,
      authorEn: authorEn !== undefined ? authorEn : userStore.authorEn,
      authorVi: authorVi !== undefined ? authorVi : userStore.authorVi,
      publishDate: publishDate || userStore.publishDate,
      isFeatured: isFeatured !== undefined ? isFeatured : userStore.isFeatured,
      isActive: isActive !== undefined ? isActive : userStore.isActive
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật user store thành công',
      data: userStore
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật user store',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * DELETE USER STORE
 * DELETE /api/user-stores/admin/:id
 * ==================================================
 */
router.delete('/admin/:id', async (req, res) => {
  try {
    const userStore = await UserStore.findByPk(req.params.id);

    if (!userStore) {
      return res.status(404).json({
        success: false,
        message: 'User store không tìm thấy'
      });
    }

    await userStore.destroy();

    res.status(200).json({
      success: true,
      message: 'Xóa user store thành công'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa user store',
      error: err.message
    });
  }
});

module.exports = router;