const express = require('express');
const router = express.Router();
const NewsCategory = require('../models/NewsCategory');

// GET all categories
router.get('/', async (req, res) => {
  try {
    const categories = await NewsCategory.findAll({
      order: [['order', 'ASC']]
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET all categories (admin)
router.get('/admin/list', async (req, res) => {
  try {
    const categories = await NewsCategory.findAll({
      order: [['order', 'ASC']]
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single category
router.get('/:id', async (req, res) => {
  try {
    const category = await NewsCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Danh mục không tìm thấy' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE category (admin)
router.post('/admin', async (req, res) => {
  try {
    const { name, order } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Tên danh mục là bắt buộc' });
    }

    const existingName = await NewsCategory.findOne({ where: { name } });
    if (existingName) {
      return res.status(400).json({ success: false, message: 'Tên danh mục đã tồn tại' });
    }

    const category = await NewsCategory.create({
      name,
      order: order || 0
    });

    res.json({ success: true, data: category, message: 'Tạo danh mục thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE category (admin)
router.put('/admin/:id', async (req, res) => {
  try {
    const category = await NewsCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Danh mục không tìm thấy' });
    }

    const { name, order } = req.body;

    // Check if name is unique (excluding current category)
    if (name && name !== category.name) {
      const existingName = await NewsCategory.findOne({ where: { name } });
      if (existingName) {
        return res.status(400).json({ success: false, message: 'Tên danh mục đã tồn tại' });
      }
    }

    await category.update({
      name: name || category.name,
      order: order !== undefined ? order : category.order
    });

    res.json({ success: true, data: category, message: 'Cập nhật danh mục thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE category (admin)
router.delete('/admin/:id', async (req, res) => {
  try {
    const category = await NewsCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Danh mục không tìm thấy' });
    }

    await category.destroy();
    res.json({ success: true, message: 'Xóa danh mục thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
