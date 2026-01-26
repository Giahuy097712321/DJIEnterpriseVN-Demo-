const express = require('express');
const router = express.Router();
const Banner = require('../models/Banner');

/**
 * =========================
 * GET ALL banners
 * GET /api/banners
 * =========================
 */
router.get('/', async (req, res) => {
  try {
    const banners = await Banner.findAll({
      order: [['order', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: 'Lấy danh sách banner thành công',
      data: banners
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách banner',
      error: err.message
    });
  }
});

/**
 * =========================
 * GET ONE banner by ID
 * GET /api/banners/:id
 * =========================
 */
router.get('/:id', async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy banner'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Lấy thông tin banner thành công',
      data: banner
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy thông tin banner',
      error: err.message
    });
  }
});

/**
 * =========================
 * CREATE banner
 * POST /api/banners
 * =========================
 */
router.post('/', async (req, res) => {
  const { key, bgImage, productImage, order, isActive } = req.body;

  if (!key || !bgImage || !productImage) {
    return res.status(400).json({
      success: false,
      message: 'Thiếu thông tin bắt buộc (key, bgImage, productImage)'
    });
  }

  try {
    const banner = await Banner.create({
      key,
      bgImage,
      productImage,
      order: order ?? 0,
      isActive: isActive ?? true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo banner thành công',
      data: banner
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: 'Tạo banner thất bại',
      error: err.message
    });
  }
});

/**
 * =========================
 * UPDATE banner
 * PUT /api/banners/:id
 * =========================
 */
router.put('/:id', async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy banner để cập nhật'
      });
    }

    await banner.update(req.body);

    res.status(200).json({
      success: true,
      message: 'Cập nhật banner thành công',
      data: banner
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: 'Cập nhật banner thất bại',
      error: err.message
    });
  }
});

/**
 * =========================
 * DELETE banner
 * DELETE /api/banners/:id
 * =========================
 */
router.delete('/:id', async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy banner để xoá'
      });
    }

    await banner.destroy();

    res.status(200).json({
      success: true,
      message: 'Xoá banner thành công'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Xoá banner thất bại',
      error: err.message
    });
  }
});

/**
 * =========================
 * TOGGLE ACTIVE banner
 * PATCH /api/banners/:id/toggle
 * =========================
 */
router.patch('/:id/toggle', async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy banner'
      });
    }

    banner.isActive = !banner.isActive;
    await banner.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật trạng thái banner thành công',
      data: banner
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: 'Không thể cập nhật trạng thái banner',
      error: err.message
    });
  }
});

module.exports = router;
