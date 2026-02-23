const express = require('express');
const router = express.Router();
const BlogCategory = require('../models/BlogCategory');

// GET all categories (public)
router.get('/', async (req, res) => {
  try {
    const categories = await BlogCategory.findAll({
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
    const categories = await BlogCategory.findAll({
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
    const category = await BlogCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE category (admin)
router.post('/admin', async (req, res) => {
  try {
    const { nameEn, nameVi, order } = req.body;

    if (!nameEn || !nameVi) {
      return res.status(400).json({ success: false, message: 'Category name (EN & VI) is required' });
    }

    const category = await BlogCategory.create({
      nameEn,
      nameVi,
      order: order || 0
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE category (admin)
router.put('/admin/:id', async (req, res) => {
  try {
    const { nameEn, nameVi, order } = req.body;

    let category = await BlogCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const oldNameVi = category.nameVi;

    category.nameEn = nameEn || category.nameEn;
    category.nameVi = nameVi || category.nameVi;
    category.order = order !== undefined ? order : category.order;

    await category.save();

    if (nameVi !== undefined && nameVi !== oldNameVi) {
      const Blog = require('../models/Blog');
      await Blog.update(
        { category: nameVi },
        { where: { category: oldNameVi } }
      );
    }

    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE category (admin)
router.delete('/admin/:id', async (req, res) => {
  try {
    const category = await BlogCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await category.destroy();
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
