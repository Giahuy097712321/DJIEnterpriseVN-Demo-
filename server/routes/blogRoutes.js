const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Blog = require('../models/Blog');

/**
 * ==================================================
 * GET ALL BLOGS (PUBLIC)
 * GET /api/blogs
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

    const { count, rows } = await Blog.findAndCountAll({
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
      message: 'Không thể lấy danh sách blog',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET BLOG CATEGORIES (PUBLIC) - distinct categories
 * GET /api/blogs/categories
 * ==================================================
 */
router.get('/categories', async (req, res) => {
  try {
    const blogs = await Blog.findAll({
      attributes: ['category'],
      where: { isActive: true },
      group: ['category']
    });
    const categories = blogs.map(b => b.category).filter(Boolean);
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi lấy danh mục', error: err.message });
  }
});

/**
 * ==================================================
 * GET BLOG BY ID (PUBLIC)
 * GET /api/blogs/:id
 * ==================================================
 */
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog || !blog.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Blog không tìm thấy'
      });
    }

    // Also fetch related blogs (same category, exclude current)
    const related = await Blog.findAll({
      where: {
        category: blog.category,
        id: { [Op.ne]: blog.id },
        isActive: true
      },
      limit: 3,
      order: [['publishDate', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: blog,
      related
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy blog',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET ALL BLOGS (ADMIN)
 * GET /api/blogs/admin/list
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

    const { count, rows } = await Blog.findAndCountAll({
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
      message: 'Lỗi khi lấy danh sách blog',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET BLOG BY ID (ADMIN)
 * GET /api/blogs/admin/detail/:id
 * ==================================================
 */
router.get('/admin/detail/:id', async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog không tìm thấy'
      });
    }

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết blog',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * CREATE BLOG
 * POST /api/blogs/admin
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

    const blog = await Blog.create({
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
      message: 'Tạo blog thành công',
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo blog',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * UPDATE BLOG
 * PUT /api/blogs/admin/:id
 * ==================================================
 */
router.put('/admin/:id', async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog không tìm thấy'
      });
    }

    const {
      titleEn, titleVi,
      descriptionEn, descriptionVi,
      contentEn, contentVi,
      image, category, authorEn, authorVi,
      publishDate, isFeatured, isActive
    } = req.body;

    await blog.update({
      titleEn: titleEn !== undefined ? titleEn : blog.titleEn,
      titleVi: titleVi !== undefined ? titleVi : blog.titleVi,
      descriptionEn: descriptionEn !== undefined ? descriptionEn : blog.descriptionEn,
      descriptionVi: descriptionVi !== undefined ? descriptionVi : blog.descriptionVi,
      contentEn: contentEn !== undefined ? contentEn : blog.contentEn,
      contentVi: contentVi !== undefined ? contentVi : blog.contentVi,
      image: image !== undefined ? image : blog.image,
      category: category || blog.category,
      authorEn: authorEn !== undefined ? authorEn : blog.authorEn,
      authorVi: authorVi !== undefined ? authorVi : blog.authorVi,
      publishDate: publishDate || blog.publishDate,
      isFeatured: isFeatured !== undefined ? isFeatured : blog.isFeatured,
      isActive: isActive !== undefined ? isActive : blog.isActive
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật blog thành công',
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật blog',
      error: err.message
    });
  }
});

/**
 * ==================================================
 * DELETE BLOG
 * DELETE /api/blogs/admin/:id
 * ==================================================
 */
router.delete('/admin/:id', async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog không tìm thấy'
      });
    }

    await blog.destroy();

    res.status(200).json({
      success: true,
      message: 'Xóa blog thành công'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa blog',
      error: err.message
    });
  }
});

module.exports = router;
