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
// URL: /api/products/items/category/:categoryId?excludeIds=1,2,3&forComparison=true
// PHẢI ĐẶT TRƯỚC route ITEMS/:ID để tránh conflict
router.get('/items/category/:categoryId', async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { excludeIds, forComparison } = req.query;

        let whereCondition = { categoryId: parseInt(categoryId) };
        
        // Nếu forComparison=true, chỉ lấy sản phẩm được bật so sánh
        if (forComparison === 'true') {
            whereCondition.show_on_comparison = true;
        }
        
        // Nếu có excludeIds, loại bỏ những sản phẩm đã chọn
        if (excludeIds) {
            const ids = excludeIds.split(',').map(id => parseInt(id));
            const { Op } = require('sequelize');
            whereCondition.id = { [Op.notIn]: ids };
        }

        const items = await ProductItem.findAll({
            where: whereCondition,
            order: [['order', 'ASC']],
            attributes: ['id', 'name', 'image', 'series', 'categoryId', 'show_on_comparison']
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

        // Sản phẩm chỉ dùng để so sánh không có trang chi tiết
        if (item.comparison_only) {
            return res.status(403).json({ message: "Sản phẩm này chỉ dùng để so sánh", comparison_only: true });
        }

        res.json(item);
    } catch (error) {
        console.error("Lỗi lấy sản phẩm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ═══════════════════════════════════════════════════════════
// COMPARISON PRODUCTS MANAGEMENT
// ═══════════════════════════════════════════════════════════

// 5. API lấy tất cả sản phẩm với trạng thái so sánh (cho Admin)
// URL: /api/products/comparison/all
router.get('/comparison/all', async (req, res) => {
    try {
        const items = await ProductItem.findAll({
            include: [{
                model: ProductCategory,
                as: 'category',
                attributes: ['id', 'name']
            }],
            order: [['categoryId', 'ASC'], ['order', 'ASC']],
            attributes: ['id', 'name', 'image', 'series', 'categoryId', 'show_on_comparison']
        });
        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy danh sách sản phẩm so sánh:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 6. API lấy sản phẩm được bật so sánh (cho Client)
// URL: /api/products/comparison/enabled
router.get('/comparison/enabled', async (req, res) => {
    try {
        const items = await ProductItem.findAll({
            where: { show_on_comparison: true },
            include: [{
                model: ProductCategory,
                as: 'category',
                attributes: ['id', 'name']
            }],
            order: [['categoryId', 'ASC'], ['order', 'ASC']],
            attributes: ['id', 'name', 'image', 'series', 'categoryId', 'show_on_comparison']
        });
        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy danh sách sản phẩm so sánh:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 7. API cập nhật trạng thái so sánh của sản phẩm
// URL: PUT /api/products/comparison/:id
router.put('/comparison/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { show_on_comparison } = req.body;
        
        const item = await ProductItem.findByPk(id);
        if (!item) {
            return res.status(404).json({ message: "Sản phẩm không tìm thấy" });
        }

        await item.update({ show_on_comparison });
        
        res.json({ 
            success: true, 
            message: show_on_comparison ? "Đã bật so sánh" : "Đã tắt so sánh",
            item 
        });
    } catch (error) {
        console.error("Lỗi cập nhật trạng thái so sánh:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 8. API cập nhật nhiều sản phẩm cùng lúc
// URL: PUT /api/products/comparison/bulk
router.put('/comparison/bulk', async (req, res) => {
    try {
        const { product_ids, show_on_comparison } = req.body;
        
        if (!Array.isArray(product_ids) || product_ids.length === 0) {
            return res.status(400).json({ message: "Danh sách sản phẩm không hợp lệ" });
        }

        await ProductItem.update(
            { show_on_comparison },
            { where: { id: product_ids } }
        );
        
        res.json({ 
            success: true, 
            message: `Đã cập nhật ${product_ids.length} sản phẩm`
        });
    } catch (error) {
        console.error("Lỗi cập nhật hàng loạt:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;