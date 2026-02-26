const express = require('express');
const router = express.Router();
const { ComparisonGroup, ProductItem, ProductCategory } = require('../models');

// ═══════════════════════════════════════════════════════════
// ADMIN: COMPARISON GROUPS CRUD
// ═══════════════════════════════════════════════════════════

// GET all groups with products + parent product info
router.get('/', async (req, res) => {
  try {
    const groups = await ComparisonGroup.findAll({
      include: [
        {
          model: ProductItem,
          as: 'products',
          attributes: ['id', 'name', 'image', 'series', 'categoryId', 'order'],
          include: [{
            model: ProductCategory,
            as: 'category',
            attributes: ['id', 'name']
          }]
        },
        {
          model: ProductItem,
          as: 'parentProduct',
          attributes: ['id', 'name', 'image', 'series']
        }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(groups);
  } catch (error) {
    console.error('Error fetching comparison groups:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ═══════════════════════════════════════════════════════════
// ADMIN: Get all products (with group info) for assignment UI
// (Must be before /:id to avoid route conflict)
// ═══════════════════════════════════════════════════════════
router.get('/admin/all-products', async (req, res) => {
  try {
    const products = await ProductItem.findAll({
      attributes: ['id', 'name', 'image', 'series', 'categoryId', 'comparison_group_id', 'order'],
      include: [{
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: [['name', 'ASC']]
    });
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ═══════════════════════════════════════════════════════════
// CLIENT: Get products in same comparison group as a given product
// ═══════════════════════════════════════════════════════════
router.get('/client/by-product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await ProductItem.findByPk(productId, {
      attributes: ['id', 'comparison_group_id']
    });

    if (!product || !product.comparison_group_id) {
      return res.json([]);
    }

    const products = await ProductItem.findAll({
      where: { comparison_group_id: product.comparison_group_id },
      attributes: ['id', 'name', 'image', 'series', 'categoryId', 'comparison_group_id'],
      include: [{
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: [['order', 'ASC'], ['name', 'ASC']]
    });

    res.json(products);
  } catch (error) {
    console.error('Error fetching comparable products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// CLIENT: Get comparison group by parent product ID (for series products)
router.get('/client/by-parent/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const group = await ComparisonGroup.findOne({
      where: { parent_product_id: productId, is_active: true }
    });

    if (!group) {
      return res.json({ group: null, products: [] });
    }

    const products = await ProductItem.findAll({
      where: { comparison_group_id: group.id },
      attributes: ['id', 'name', 'image', 'series', 'categoryId', 'comparison_group_id'],
      include: [{
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: [['order', 'ASC'], ['name', 'ASC']]
    });

    res.json({ group: { id: group.id, name: group.name }, products });
  } catch (error) {
    console.error('Error fetching group by parent:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// CLIENT: Get all products in a group
router.get('/client/group/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;

    const products = await ProductItem.findAll({
      where: { comparison_group_id: groupId },
      attributes: ['id', 'name', 'image', 'series', 'categoryId', 'comparison_group_id'],
      include: [{
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: [['order', 'ASC'], ['name', 'ASC']]
    });

    res.json(products);
  } catch (error) {
    console.error('Error fetching group products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET single group with products (must be AFTER specific routes)
router.get('/:id', async (req, res) => {
  try {
    const group = await ComparisonGroup.findByPk(req.params.id, {
      include: [{
        model: ProductItem,
        as: 'products',
        attributes: ['id', 'name', 'image', 'series', 'categoryId', 'order'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }]
    });

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    res.json(group);
  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// CREATE group
router.post('/', async (req, res) => {
  try {
    const { name, description, is_active, parent_product_id } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Group name is required' });
    }

    const group = await ComparisonGroup.create({
      name: name.trim(),
      description: description?.trim() || null,
      is_active: is_active !== false,
      parent_product_id: parent_product_id || null
    });

    res.status(201).json(group);
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE group
router.put('/:id', async (req, res) => {
  try {
    const { name, description, is_active, parent_product_id } = req.body;

    const group = await ComparisonGroup.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    await group.update({
      name: name?.trim() || group.name,
      description: description !== undefined ? (description?.trim() || null) : group.description,
      is_active: is_active !== undefined ? is_active : group.is_active,
      parent_product_id: parent_product_id !== undefined ? (parent_product_id || null) : group.parent_product_id
    });

    res.json(group);
  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE group
router.delete('/:id', async (req, res) => {
  try {
    const group = await ComparisonGroup.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Unlink products from this group
    await ProductItem.update(
      { comparison_group_id: null },
      { where: { comparison_group_id: req.params.id } }
    );

    await group.destroy();

    res.json({ success: true, message: 'Group deleted' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ═══════════════════════════════════════════════════════════
// ADMIN: Bulk update products in a group
// ═══════════════════════════════════════════════════════════
router.put('/:groupId/products', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { product_ids } = req.body;

    const group = await ComparisonGroup.findByPk(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Remove all products from this group
    await ProductItem.update(
      { comparison_group_id: null },
      { where: { comparison_group_id: groupId } }
    );

    // Add selected product IDs to this group
    if (product_ids && product_ids.length > 0) {
      await ProductItem.update(
        { comparison_group_id: groupId },
        { where: { id: product_ids } }
      );
    }

    // Return updated group with products
    const updatedGroup = await ComparisonGroup.findByPk(groupId, {
      include: [{
        model: ProductItem,
        as: 'products',
        attributes: ['id', 'name', 'image', 'series', 'categoryId', 'order'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }]
    });

    res.json({ success: true, group: updatedGroup });
  } catch (error) {
    console.error('Error updating group products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;