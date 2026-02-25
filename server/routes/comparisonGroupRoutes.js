const express = require('express');
const router = express.Router();
const { ComparisonGroup, ProductItem, ProductCategory } = require('../models');

// ═══════════════════════════════════════════════════════════
// COMPARISON GROUPS CRUD
// ═══════════════════════════════════════════════════════════

// GET all groups with product count
router.get('/', async (req, res) => {
  try {
    const groups = await ComparisonGroup.findAll({
      include: [{
        model: ProductItem,
        as: 'products',
        attributes: ['id', 'name', 'image', 'categoryId'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }],
      order: [['created_at', 'DESC']]
    });
    res.json(groups);
  } catch (error) {
    console.error('Lỗi lấy danh sách nhóm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// GET single group
router.get('/:id', async (req, res) => {
  try {
    const group = await ComparisonGroup.findByPk(req.params.id, {
      include: [{
        model: ProductItem,
        as: 'products',
        attributes: ['id', 'name', 'image', 'series', 'categoryId'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }]
    });
    
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm' });
    }
    
    res.json(group);
  } catch (error) {
    console.error('Lỗi lấy nhóm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// CREATE group
router.post('/', async (req, res) => {
  try {
    const { name, description, is_active } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Tên nhóm là bắt buộc' });
    }
    
    const group = await ComparisonGroup.create({
      name: name.trim(),
      description: description?.trim() || null,
      is_active: is_active !== false
    });
    
    res.status(201).json(group);
  } catch (error) {
    console.error('Lỗi tạo nhóm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// UPDATE group
router.put('/:id', async (req, res) => {
  try {
    const { name, description, is_active } = req.body;
    
    const group = await ComparisonGroup.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm' });
    }
    
    await group.update({
      name: name?.trim() || group.name,
      description: description !== undefined ? (description?.trim() || null) : group.description,
      is_active: is_active !== undefined ? is_active : group.is_active
    });
    
    res.json(group);
  } catch (error) {
    console.error('Lỗi cập nhật nhóm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// DELETE group
router.delete('/:id', async (req, res) => {
  try {
    const group = await ComparisonGroup.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm' });
    }
    
    // Remove products from this group (set comparison_group_id to null)
    await ProductItem.update(
      { comparison_group_id: null },
      { where: { comparison_group_id: req.params.id } }
    );
    
    await group.destroy();
    
    res.json({ success: true, message: 'Đã xóa nhóm' });
  } catch (error) {
    console.error('Lỗi xóa nhóm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ═══════════════════════════════════════════════════════════
// PRODUCT ASSIGNMENT TO GROUPS
// ═══════════════════════════════════════════════════════════

// Add product to group
router.post('/:groupId/products/:productId', async (req, res) => {
  try {
    const { groupId, productId } = req.params;
    
    const group = await ComparisonGroup.findByPk(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm' });
    }
    
    const product = await ProductItem.findByPk(productId);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    await product.update({ 
      comparison_group_id: groupId,
      show_on_comparison: true 
    });
    
    res.json({ success: true, message: 'Đã thêm sản phẩm vào nhóm' });
  } catch (error) {
    console.error('Lỗi thêm sản phẩm vào nhóm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Remove product from group
router.delete('/:groupId/products/:productId', async (req, res) => {
  try {
    const { groupId, productId } = req.params;
    
    const product = await ProductItem.findByPk(productId);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    if (product.comparison_group_id != groupId) {
      return res.status(400).json({ message: 'Sản phẩm không thuộc nhóm này' });
    }
    
    await product.update({ 
      comparison_group_id: null,
      show_on_comparison: false 
    });
    
    res.json({ success: true, message: 'Đã xóa sản phẩm khỏi nhóm' });
  } catch (error) {
    console.error('Lỗi xóa sản phẩm khỏi nhóm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Bulk update products in group
router.put('/:groupId/products', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { product_ids } = req.body;
    
    const group = await ComparisonGroup.findByPk(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Không tìm thấy nhóm' });
    }
    
    // First, remove all products from this group
    await ProductItem.update(
      { comparison_group_id: null, show_on_comparison: false },
      { where: { comparison_group_id: groupId } }
    );
    
    // Then, add selected products to this group
    if (product_ids && product_ids.length > 0) {
      await ProductItem.update(
        { comparison_group_id: groupId, show_on_comparison: true },
        { where: { id: product_ids } }
      );
    }
    
    // Return updated group with products
    const updatedGroup = await ComparisonGroup.findByPk(groupId, {
      include: [{
        model: ProductItem,
        as: 'products',
        attributes: ['id', 'name', 'image', 'categoryId']
      }]
    });
    
    res.json({ success: true, group: updatedGroup });
  } catch (error) {
    console.error('Lỗi cập nhật sản phẩm trong nhóm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ═══════════════════════════════════════════════════════════
// CLIENT API - Get products for comparison by group
// ═══════════════════════════════════════════════════════════

// Get all active groups with products (for client)
router.get('/client/active', async (req, res) => {
  try {
    const groups = await ComparisonGroup.findAll({
      where: { is_active: true },
      include: [{
        model: ProductItem,
        as: 'products',
        where: { show_on_comparison: true },
        required: false,
        attributes: ['id', 'name', 'image', 'series', 'categoryId'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }],
      order: [['name', 'ASC']]
    });
    
    // Filter out groups with no products
    const groupsWithProducts = groups.filter(g => g.products && g.products.length > 0);
    
    res.json(groupsWithProducts);
  } catch (error) {
    console.error('Lỗi lấy nhóm so sánh cho client:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Get products in a specific group (for client comparison dropdown)
router.get('/client/group/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    
    const products = await ProductItem.findAll({
      where: { 
        comparison_group_id: groupId,
        show_on_comparison: true 
      },
      attributes: ['id', 'name', 'image', 'series', 'categoryId', 'comparison_group_id'],
      order: [['order', 'ASC']]
    });
    
    res.json(products);
  } catch (error) {
    console.error('Lỗi lấy sản phẩm trong nhóm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// Get products in same comparison group by product ID (for client dropdown)
router.get('/client/by-product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    
    // Find the product to get its comparison_group_id
    const product = await ProductItem.findByPk(productId, {
      attributes: ['id', 'comparison_group_id']
    });
    
    if (!product || !product.comparison_group_id) {
      return res.json([]);
    }
    
    // Get all products in the same comparison group
    const products = await ProductItem.findAll({
      where: { 
        comparison_group_id: product.comparison_group_id,
        show_on_comparison: true 
      },
      attributes: ['id', 'name', 'image', 'series', 'categoryId', 'comparison_group_id'],
      order: [['order', 'ASC']]
    });
    
    res.json(products);
  } catch (error) {
    console.error('Lỗi lấy sản phẩm cùng nhóm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
