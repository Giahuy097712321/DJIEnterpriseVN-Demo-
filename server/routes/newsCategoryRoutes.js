const express = require('express');
const router = express.Router();
const NewsCategory = require('../models/NewsCategory');

// GET all categories (public - returns localized based on lang param)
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

    const category = await NewsCategory.create({
      nameEn,
      nameVi,
      order: order || 0
    });

    res.json({ success: true, data: category, message: 'Category created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE category (admin)
router.put('/admin/:id', async (req, res) => {
  try {
    const category = await NewsCategory.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { nameEn, nameVi, order } = req.body;

    // capture old localized name for cascading update
    const oldNameVi = category.nameVi;

    await category.update({
      nameEn: nameEn !== undefined ? nameEn : category.nameEn,
      nameVi: nameVi !== undefined ? nameVi : category.nameVi,
      order: order !== undefined ? order : category.order
    });

    // if Vietnamese name changed, update news items using that category
    if (nameVi !== undefined && nameVi !== oldNameVi) {
      const News = require('../models/News');
      await News.update(
        { category: nameVi },
        { where: { category: oldNameVi } }
      );
    }

    res.json({ success: true, data: category, message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE category (admin)
router.delete('/admin/:id', async (req, res) => {
  try {
    const category = await NewsCategory.findByPk(req.params.id);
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
