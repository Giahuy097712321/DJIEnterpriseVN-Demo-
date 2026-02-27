// server/routes/specsItemTypeRoutes.js
const express = require('express');
const router = express.Router();
const SpecItemType = require('../models/SpecItemType');
const SpecItem = require('../models/SpecItem');

// ============================================================
// GET / - Lấy tất cả item types (ordered by spec_title_vi)
// ============================================================
router.get('/', async (req, res) => {
    try {
        const itemTypes = await SpecItemType.findAll({
            order: [['spec_title_vi', 'ASC']]
        });
        res.json(itemTypes);
    } catch (error) {
        console.error('Lỗi lấy item types:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// GET /:spec_item_type_id - Lấy chi tiết một item type
// ============================================================
router.get('/:spec_item_type_id', async (req, res) => {
    try {
        const { spec_item_type_id } = req.params;
        
        const itemType = await SpecItemType.findOne({
            where: { spec_item_type_id }
        });

        if (!itemType) {
            return res.status(404).json({ message: 'Không tìm thấy item type' });
        }

        // Đếm số spec_items sử dụng item type này
        const usageCount = await SpecItem.count({
            where: { spec_item_type_id }
        });

        res.json({ ...itemType.toJSON(), usageCount });
    } catch (error) {
        console.error('Lỗi lấy item type:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// POST / - Tạo item type mới
// ============================================================
router.post('/', async (req, res) => {
    try {
        const { spec_title_vi, spec_title_en, sort_order, show_on_comparison, show_on_specs } = req.body;

        const titleVi = spec_title_vi ? spec_title_vi.trim() : null;
        const titleEn = spec_title_en ? spec_title_en.trim() : null;

        if (!titleVi && !titleEn) {
            return res.status(400).json({ message: 'Vui lòng nhập tên thông số (Tiếng Việt hoặc Tiếng Anh)' });
        }

        // Kiểm tra trùng lặp - chỉ kiểm tra nếu có giá trị
        if (titleVi) {
            const existingVi = await SpecItemType.findOne({
                where: { spec_title_vi: titleVi }
            });
            if (existingVi) {
                return res.status(409).json({ message: 'Tên thông số (VI) này đã tồn tại' });
            }
        }

        if (titleEn) {
            const existingEn = await SpecItemType.findOne({
                where: { spec_title_en: titleEn }
            });
            if (existingEn) {
                return res.status(409).json({ message: 'Tên thông số (EN) này đã tồn tại' });
            }
        }

        const newItemType = await SpecItemType.create({
            spec_title_vi: titleVi,
            spec_title_en: titleEn,
            sort_order: sort_order || 0,
            show_on_comparison: show_on_comparison !== undefined ? show_on_comparison : true,
            show_on_specs: show_on_specs !== undefined ? show_on_specs : true
        });

        res.status(201).json(newItemType);
    } catch (error) {
        console.error('Lỗi tạo item type:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// PUT /:spec_item_type_id - Cập nhật item type
// ============================================================
router.put('/:spec_item_type_id', async (req, res) => {
    try {
        const { spec_item_type_id } = req.params;
        const { spec_title_vi, spec_title_en, sort_order } = req.body;

        const itemType = await SpecItemType.findOne({
            where: { spec_item_type_id }
        });

        if (!itemType) {
            return res.status(404).json({ message: 'Không tìm thấy item type' });
        }

        const titleVi = spec_title_vi ? spec_title_vi.trim() : null;
        const titleEn = spec_title_en ? spec_title_en.trim() : null;

        // Check at least one title is provided
        if (!titleVi && !titleEn) {
            return res.status(400).json({ message: 'Vui lòng nhập tên thông số (Tiếng Việt hoặc Tiếng Anh)' });
        }

        // Kiểm tra xung đột tên nếu đang thay đổi (so sánh case-insensitive)
        if (titleVi && titleVi.toLowerCase() !== (itemType.spec_title_vi || '').toLowerCase()) {
            const existing = await SpecItemType.findOne({
                where: { spec_title_vi: titleVi }
            });
            if (existing) {
                return res.status(409).json({ message: 'Tên item type (VI) này đã được sử dụng' });
            }
        }

        if (titleEn && titleEn.toLowerCase() !== (itemType.spec_title_en || '').toLowerCase()) {
            const existing = await SpecItemType.findOne({
                where: { spec_title_en: titleEn }
            });
            if (existing) {
                return res.status(409).json({ message: 'Tên item type (EN) này đã được sử dụng' });
            }
        }

        const { show_on_comparison, show_on_specs } = req.body;

        await itemType.update({
            spec_title_vi: titleVi,
            spec_title_en: titleEn,
            sort_order: sort_order !== undefined ? sort_order : itemType.sort_order,
            show_on_comparison: show_on_comparison !== undefined ? show_on_comparison : itemType.show_on_comparison,
            show_on_specs: show_on_specs !== undefined ? show_on_specs : itemType.show_on_specs
        });

        res.json(itemType);
    } catch (error) {
        console.error('Lỗi cập nhật item type:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// DELETE /:spec_item_type_id - Xóa item type (nếu không đang sử dụng)
// ============================================================
router.delete('/:spec_item_type_id', async (req, res) => {
    try {
        const { spec_item_type_id } = req.params;

        const itemType = await SpecItemType.findOne({
            where: { spec_item_type_id }
        });

        if (!itemType) {
            return res.status(404).json({ message: 'Không tìm thấy item type' });
        }

        // Kiểm tra xem có spec_items nào đang sử dụng không
        const usageCount = await SpecItem.count({
            where: { spec_item_type_id }
        });

        if (usageCount > 0) {
            return res.status(409).json({
                message: `Không thể xóa. Có ${usageCount} spec items đang sử dụng item type này`,
                usageCount
            });
        }

        await itemType.destroy();
        res.json({ message: 'Xóa item type thành công' });
    } catch (error) {
        console.error('Lỗi xóa item type:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// PUT /reorder - Cập nhật thứ tự hàng loạt
// ============================================================
router.put('/reorder', async (req, res) => {
    try {
        const { itemTypes } = req.body;

        if (!Array.isArray(itemTypes)) {
            return res.status(400).json({ message: 'itemTypes phải là một mảng' });
        }

        for (const item of itemTypes) {
            await SpecItemType.update(
                { sort_order: item.sort_order },
                { where: { spec_item_type_id: item.spec_item_type_id } }
            );
        }

        res.json({ message: 'Cập nhật thứ tự thành công' });
    } catch (error) {
        console.error('Lỗi cập nhật thứ tự:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

module.exports = router;
