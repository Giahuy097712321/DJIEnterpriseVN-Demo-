// server/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const ProductItem = require('../models/ProductItem');
const ProductCategory = require('../models/ProductCategory');

// 1. API lấy danh sách Danh mục (cho Sidebar bên trái)
// URL: /api/products/categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await ProductCategory.findAll({
            order: [['order', 'ASC']], // Sắp xếp theo thứ tự
            attributes: ['id', 'name', 'image'] // Lấy thêm image
        });
        res.json(categories);
    } catch (error) {
        console.error("Lỗi lấy danh mục:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 2. API lấy Sản phẩm theo ID Danh mục (cho vùng nội dung chính)
// URL: /api/products/items?categoryId=1
router.get('/items', async (req, res) => {
    try {
        const { categoryId } = req.query; 
        
        let whereCondition = {};
        if (categoryId) {
            whereCondition.categoryId = categoryId;
        }

        const items = await ProductItem.findAll({
            where: whereCondition,
            order: [['order', 'ASC']]
        });

        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy sản phẩm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;