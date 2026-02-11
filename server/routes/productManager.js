// server/routes/productManager.js
const express = require('express');
const router = express.Router();
const ProductCategory = require('../models/ProductCategory');
const ProductItem = require('../models/ProductItem');

// 1. LẤY TẤT CẢ (GET ALL)
router.get('/', async (req, res) => {
    try {
        const categories = await ProductCategory.findAll({
            include: [{
                model: ProductItem,
                as: 'items'
            }],
            order: [
                ['row', 'DESC'], // Sắp xếp Category theo hàng
                ['order', 'ASC'], // Sắp xếp Category theo thứ tự
                // Sắp xếp các Item bên trong Category:
                [{ model: ProductItem, as: 'items' }, 'order', 'ASC'] 
            ]
        });
        res.json({ success: true, data: categories });
    } catch (err) {
        // Log lỗi ra terminal để bạn dễ debug
        console.error("Lỗi API Product Manager:", err); 
        res.status(500).json({ success: false, message: err.message });
    }
});

// 2. TẠO HOẶC CẬP NHẬT DANH MỤC (UPSERT CATEGORY)
router.post('/category/save', async (req, res) => {
    try {
        const { id, name, description, image, row, order } = req.body;
        
        if (id) {
            // Update
            await ProductCategory.update(
                { name, description, image, row, order },
                { where: { id } }
            );
            res.json({ success: true, message: "Đã cập nhật danh mục!" });
        } else {
            // Create
            await ProductCategory.create({ name, description, image, row, order });
            res.json({ success: true, message: "Đã tạo danh mục mới!" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 3. XÓA DANH MỤC (DELETE CATEGORY)
router.delete('/category/:id', async (req, res) => {
    try {
        await ProductCategory.destroy({ where: { id: req.params.id } });
        res.json({ success: true, message: "Đã xóa danh mục!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi: Không thể xóa danh mục đang chứa sản phẩm hoặc lỗi server." });
    }
});

/// 4. TẠO HOẶC CẬP NHẬT SẢN PHẨM CON (UPSERT ITEM)
router.post('/item/save', async (req, res) => {
    try {
        // BỔ SUNG: Thêm 'series' vào phần lấy dữ liệu từ body
        const { id, name, link, series, image, categoryId, order } = req.body; 

        if (id) {
            // Cập nhật sản phẩm: BỔ SUNG 'series' vào đối tượng update
            await ProductItem.update(
                { name, link, series, categoryId, order },
                { where: { id } }
            );
            res.json({ success: true, message: "Đã cập nhật sản phẩm!" });
        } else {
            // Tạo mới sản phẩm: BỔ SUNG 'series' vào đối tượng create
            await ProductItem.create({ name, link, series, categoryId, order });
            res.json({ success: true, message: "Đã thêm sản phẩm mới!" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 5. XÓA SẢN PHẨM CON (DELETE ITEM)
router.delete('/item/:id', async (req, res) => {
    try {
        await ProductItem.destroy({ where: { id: req.params.id } });
        res.json({ success: true, message: "Đã xóa sản phẩm!" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;