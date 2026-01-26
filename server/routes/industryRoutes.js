const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');

/**
 * GET ALL industries
 * GET /api/industries
 */
router.get('/', async (req, res) => {
  try {
    const industries = await Industry.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      message: 'Lấy danh sách lĩnh vực thành công',
      data: industries
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách lĩnh vực',
      error: err.message
    });
  }
});

/**
 * GET ONE industry by ID
 * GET /api/industries/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lĩnh vực'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Lấy thông tin lĩnh vực thành công',
      data: industry
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy thông tin lĩnh vực',
      error: err.message
    });
  }
});

/**
 * CREATE industry
 * POST /api/industries
 */
router.post('/', async (req, res) => {
  const { key, image, path } = req.body;

  if (!key || !image || !path) {
    return res.status(400).json({
      success: false,
      message: 'Thiếu thông tin bắt buộc (key, image, path)'
    });
  }

  try {
    const industry = await Industry.create({ key, image, path });

    res.status(201).json({
      success: true,
      message: 'Tạo lĩnh vực mới thành công',
      data: industry
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: 'Tạo lĩnh vực thất bại',
      error: err.message
    });
  }
});

/**
 * UPDATE industry
 * PUT /api/industries/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lĩnh vực để cập nhật'
      });
    }

    await industry.update(req.body);

    res.status(200).json({
      success: true,
      message: 'Cập nhật lĩnh vực thành công',
      data: industry
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: 'Cập nhật lĩnh vực thất bại',
      error: err.message
    });
  }
});

/**
 * DELETE industry
 * DELETE /api/industries/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lĩnh vực để xoá'
      });
    }

    await industry.destroy();

    res.status(200).json({
      success: true,
      message: 'Xoá lĩnh vực thành công'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Xoá lĩnh vực thất bại',
      error: err.message
    });
  }
});

module.exports = router;
