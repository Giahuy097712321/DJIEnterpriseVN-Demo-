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

// 3. API lấy Sản phẩm cùng danh mục (cho Dropdown trong Comparison)
// URL: /api/products/items/category/:categoryId?excludeIds=1,2,3
// PHẢI ĐẶT TRƯỚC route ITEMS/:ID để tránh conflict
router.get('/items/category/:categoryId', async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { excludeIds } = req.query;

        let whereCondition = { categoryId: parseInt(categoryId) };
        
        // Nếu có excludeIds, loại bỏ những sản phẩm đã chọn
        if (excludeIds) {
            const ids = excludeIds.split(',').map(id => parseInt(id));
            const { Op } = require('sequelize');
            whereCondition.id = { [Op.notIn]: ids };
        }

        const items = await ProductItem.findAll({
            where: whereCondition,
            order: [['order', 'ASC']],
            attributes: ['id', 'name', 'image', 'series', 'categoryId']
        });

        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy sản phẩm cùng danh mục:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 4. API lấy Sản phẩm theo ID (để lấy chi tiết sản phẩm)
// URL: /api/products/items/:id
router.get('/items/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const item = await ProductItem.findByPk(id);
        
        if (!item) {
            return res.status(404).json({ message: "Sản phẩm không tìm thấy" });
        }

        res.json(item);
    } catch (error) {
        console.error("Lỗi lấy sản phẩm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;