const express = require('express');
const router = express.Router();
const Banner = require('../models/Banner');

/**
 * ==================================================
 * GET ALL BANNERS (PUBLIC)
 * GET /api/banners
 * ==================================================
 */
router.get('/', async (req, res) => {
  try {
    const banners = await Banner.findAll({
      where: { isActive: true },
      order: [['order', 'ASC']]
    });

    res.status(200).json({
      success: true,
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
 * ==================================================
 * GET ALL BANNERS (ADMIN)
 * GET /api/banners/admin
 * ==================================================
 */
router.get('/admin', async (req, res) => {
  try {
    const banners = await Banner.findAll({
      order: [['order', 'ASC']]
    });

    res.status(200).json({
      success: true,
      data: banners
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

/**
 * ==================================================
 * GET ONE BANNER BY ID
 * GET /api/banners/:id
 * ==================================================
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
      data: banner
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

/**
 * ==================================================
 * CREATE BANNER
 * POST /api/banners
 * ==================================================
 */
router.post('/', async (req, res) => {
  try {
    const banner = await Banner.create({
      key: req.body.key,
      bgImage: req.body.bgImage,

      bannerLink: req.body.bannerLink,

      primaryButtonText: req.body.primaryButtonText,
      primaryButtonLink: req.body.primaryButtonLink,

      secondaryButtonText: req.body.secondaryButtonText,
      secondaryButtonLink: req.body.secondaryButtonLink,

      order: req.body.order ?? 0,
      isActive: req.body.isActive ?? true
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
 * ==================================================
 * UPDATE BANNER
 * PUT /api/banners/:id
 * ==================================================
 */
router.put('/:id', async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy banner'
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
 * ==================================================
 * DELETE BANNER
 * DELETE /api/banners/:id
 * ==================================================
 */
router.delete('/:id', async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy banner'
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
 * ==================================================
 * TOGGLE ACTIVE
 * PATCH /api/banners/:id/toggle
 * ==================================================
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
      message: 'Đã cập nhật trạng thái banner',
      data: banner
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
});

module.exports = router;
