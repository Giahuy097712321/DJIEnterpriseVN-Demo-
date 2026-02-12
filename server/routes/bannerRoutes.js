const express = require('express');
const router = express.Router();
const { Banner } = require('../models'); // Đảm bảo model Banner đã được export từ models/index.js

// 1. GET /api/banners/admin - Lấy danh sách cho Admin
router.get('/admin', async (req, res) => {
    try {
        const banners = await Banner.findAll({
            order: [['order', 'ASC'], ['createdAt', 'DESC']]
        });
        res.json({ success: true, data: banners });
    } catch (error) {
        console.error("Lỗi lấy danh sách banner:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
});

// 2. POST /api/banners - Thêm mới Banner
router.post('/', async (req, res) => {
    try {
        const newBanner = await Banner.create(req.body);
        res.json({ success: true, data: newBanner });
    } catch (error) {
        console.error("Lỗi thêm banner:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
});

// 3. PUT /api/banners/:id - Cập nhật Banner
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await Banner.update(req.body, { where: { id } });
        const updatedBanner = await Banner.findByPk(id);
        res.json({ success: true, data: updatedBanner });
    } catch (error) {
        console.error("Lỗi cập nhật banner:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
});

// 4. DELETE /api/banners/:id - Xóa Banner
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await Banner.destroy({ where: { id } });
        res.json({ success: true, message: "Đã xóa thành công" });
    } catch (error) {
        console.error("Lỗi xóa banner:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
});

module.exports = router;