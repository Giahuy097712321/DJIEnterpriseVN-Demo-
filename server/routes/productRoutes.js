// server/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const ProductItem = require('../models/ProductItem');
const ProductCategory = require('../models/ProductCategory');

// 1. API lấy danh sách Danh mục (cho Sidebar)
router.get('/categories', async (req, res) => {
    try {
        const categories = await ProductCategory.findAll({
            order: [['order', 'ASC']], // Sắp xếp theo thứ tự bạn muốn
            // Có thể thêm attributes nếu chỉ muốn lấy id và name
            attributes: ['id', 'name', 'image'] 
        });
        res.json(categories);
    } catch (error) {
        console.error("Lỗi lấy danh mục:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 2. API lấy Sản phẩm theo ID Danh mục (cho Content)
router.get('/items', async (req, res) => {
    try {
        const { categoryId } = req.query; // Lấy categoryId từ query URL (?categoryId=1)
        
        // Tạo điều kiện lọc
        let whereCondition = {};
        if (categoryId) {
            whereCondition.categoryId = categoryId;
        }

        const items = await ProductItem.findAll({
            where: whereCondition,
            order: [['order', 'ASC']], // Sắp xếp sản phẩm
             // include: [{ model: ProductCategory, as: 'category' }] // Bỏ comment nếu muốn lấy thêm thông tin category
        });

        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy sản phẩm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;