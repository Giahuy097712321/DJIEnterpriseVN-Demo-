const express = require('express');
const router = express.Router();
const { ProductComparison, ProductItem, ProductCategory } = require('../models');
const { Op } = require('sequelize');

// ═══════════════════════════════════════════════════════════
// ADMIN: Get all products with their comparable products count
// ═══════════════════════════════════════════════════════════
router.get('/admin/all', async (req, res) => {
  try {
    const products = await ProductItem.findAll({
      attributes: ['id', 'name', 'image', 'series', 'categoryId'],
      include: [{
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: [['name', 'ASC']]
    });

    // Get comparison counts for each product
    const comparisons = await ProductComparison.findAll();
    const countMap = {};
    comparisons.forEach(c => {
      countMap[c.product_id] = (countMap[c.product_id] || 0) + 1;
    });

    const result = products.map(p => ({
      ...p.toJSON(),
      comparableCount: countMap[p.id] || 0
    }));

    res.json(result);
  } catch (error) {
    console.error('Lỗi lấy danh sách sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ═══════════════════════════════════════════════════════════
// ADMIN: Get comparable products for a specific product
// ═══════════════════════════════════════════════════════════
router.get('/admin/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const comparisons = await ProductComparison.findAll({
      where: { product_id: productId },
      include: [{
        model: ProductItem,
        as: 'comparable_product',
        attributes: ['id', 'name', 'image', 'series', 'categoryId'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }]
    });

    const comparableProducts = comparisons.map(c => c.comparable_product);
    res.json(comparableProducts);
  } catch (error) {
    console.error('Lỗi lấy sản phẩm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ═══════════════════════════════════════════════════════════
// ADMIN: Set comparable products for a product (bulk update)
// ═══════════════════════════════════════════════════════════
router.put('/admin/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { comparable_ids } = req.body; // array of product IDs

    // Verify source product exists
    const product = await ProductItem.findByPk(productId);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    // Remove all existing comparisons for this product
    await ProductComparison.destroy({
      where: { product_id: productId }
    });

    // Create new comparisons
    if (comparable_ids && comparable_ids.length > 0) {
      const records = comparable_ids
        .filter(id => id !== parseInt(productId)) // prevent self-comparison
        .map(comparable_product_id => ({
          product_id: parseInt(productId),
          comparable_product_id
        }));

      if (records.length > 0) {
        await ProductComparison.bulkCreate(records, { ignoreDuplicates: true });
      }
    }

    // Return updated list
    const updatedComparisons = await ProductComparison.findAll({
      where: { product_id: productId },
      include: [{
        model: ProductItem,
        as: 'comparable_product',
        attributes: ['id', 'name', 'image', 'series', 'categoryId'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }]
    });

    const comparableProducts = updatedComparisons.map(c => c.comparable_product);
    res.json({ success: true, comparableProducts });
  } catch (error) {
    console.error('Lỗi cập nhật sản phẩm so sánh:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// ═══════════════════════════════════════════════════════════
// CLIENT: Get comparable products for dropdown
// ═══════════════════════════════════════════════════════════
router.get('/client/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const comparisons = await ProductComparison.findAll({
      where: { product_id: productId },
      include: [{
        model: ProductItem,
        as: 'comparable_product',
        attributes: ['id', 'name', 'image', 'series', 'categoryId'],
        include: [{
          model: ProductCategory,
          as: 'category',
          attributes: ['id', 'name']
        }]
      }]
    });

    const comparableProducts = comparisons.map(c => c.comparable_product);
    res.json(comparableProducts);
  } catch (error) {
    console.error('Lỗi lấy sản phẩm so sánh cho client:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
