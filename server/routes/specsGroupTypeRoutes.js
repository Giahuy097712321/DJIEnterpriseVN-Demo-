// server/routes/specsGroupTypeRoutes.js
const express = require('express');
const router = express.Router();
const SpecGroupType = require('../models/SpecGroupType');
const SpecGroup = require('../models/SpecGroup');
const { Op } = require('sequelize');

// ============================================================
// 1. LẤY TẤT CẢ LOẠI NHÓM
//    GET /api/group-types
// ============================================================
router.get('/', async (req, res) => {
    try {
        const groupTypes = await SpecGroupType.findAll({
            order: [['group_title_vi', 'ASC']],
        });
        res.json(groupTypes);
    } catch (error) {
        console.error("Lỗi lấy loại nhóm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 2. LẤY MỘT LOẠI NHÓM CỤ THỂ (kèm số lượng group sử dụng)
//    GET /api/group-types/:group_type_id
// ============================================================
router.get('/:group_type_id', async (req, res) => {
    try {
        const { group_type_id } = req.params;

        const groupType = await SpecGroupType.findOne({
            where: { group_type_id }
        });

        if (!groupType) {
            return res.status(404).json({ message: "Không tìm thấy loại nhóm" });
        }

        // Đếm số lượng group sử dụng loại này
        const specGroupsCount = await SpecGroup.count({
            where: { group_type_id }
        });

        res.json({
            ...groupType.toJSON(),
            spec_groups_count: specGroupsCount
        });
    } catch (error) {
        console.error("Lỗi lấy loại nhóm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 3. THÊM LOẠI NHÓM MỚI
//    POST /api/group-types
// ============================================================
router.post('/', async (req, res) => {
    try {
        const { group_title_vi, group_title_en, sort_order } = req.body;

        if (!group_title_vi) {
            return res.status(400).json({ message: "group_title_vi là bắt buộc" });
        }

        // Check tên đã tồn tại
        const existing = await SpecGroupType.findOne({
            where: { group_title_vi }
        });

        if (existing) {
            return res.status(409).json({ message: "Tên loại nhóm này đã tồn tại" });
        }

        const newGroupType = await SpecGroupType.create({
            group_title_vi,
            group_title_en: group_title_en || null,
            sort_order: sort_order || 0
        });

        res.status(201).json(newGroupType);
    } catch (error) {
        console.error("Lỗi tạo loại nhóm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 4. CẬP NHẬT LOẠI NHÓM
//    PUT /api/group-types/:group_type_id
// ============================================================
router.put('/:group_type_id', async (req, res) => {
    try {
        const { group_type_id } = req.params;
        const { group_title_vi, group_title_en, sort_order } = req.body;

        const groupType = await SpecGroupType.findOne({
            where: { group_type_id }
        });

        if (!groupType) {
            return res.status(404).json({ message: "Không tìm thấy loại nhóm" });
        }

        // Nếu update tên, check không trùng với tên khác
        if (group_title_vi && group_title_vi !== groupType.group_title_vi) {
            const existing = await SpecGroupType.findOne({
                where: { group_title_vi }
            });

            if (existing) {
                return res.status(409).json({ message: "Tên loại nhóm này đã tồn tại" });
            }
        }

        await groupType.update({
            group_title_vi: group_title_vi !== undefined ? group_title_vi : groupType.group_title_vi,
            group_title_en: group_title_en !== undefined ? group_title_en : groupType.group_title_en,
            sort_order: sort_order !== undefined ? sort_order : groupType.sort_order
        });

        res.json(groupType);
    } catch (error) {
        console.error("Lỗi cập nhật loại nhóm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 5. XÓA LOẠI NHÓM
//    DELETE /api/group-types/:group_type_id
//    (chỉ xóa được nếu không có spec group nào sử dụng)
// ============================================================
router.delete('/:group_type_id', async (req, res) => {
    try {
        const { group_type_id } = req.params;

        const groupType = await SpecGroupType.findOne({
            where: { group_type_id }
        });

        if (!groupType) {
            return res.status(404).json({ message: "Không tìm thấy loại nhóm" });
        }

        // Check có spec group nào sử dụng không
        const specGroupsCount = await SpecGroup.count({
            where: { group_type_id }
        });

        if (specGroupsCount > 0) {
            return res.status(400).json({
                message: `Không thể xóa. Có ${specGroupsCount} sản phẩm sử dụng loại nhóm này.`,
                spec_groups_count: specGroupsCount
            });
        }

        await groupType.destroy();
        res.json({ message: "Xóa loại nhóm thành công" });
    } catch (error) {
        console.error("Lỗi xóa loại nhóm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 6. CẬP NHẬT THỨ TỰ HÀNG LOẠT
//    PUT /api/group-types/reorder
// ============================================================
router.put('/reorder', async (req, res) => {
    try {
        const { groupTypes } = req.body;

        if (!Array.isArray(groupTypes)) {
            return res.status(400).json({ message: "groupTypes phải là mảng" });
        }

        for (const item of groupTypes) {
            await SpecGroupType.update(
                { sort_order: item.sort_order },
                { where: { group_type_id: item.group_type_id } }
            );
        }

        res.json({ message: "Cập nhật thứ tự thành công" });
    } catch (error) {
        console.error("Lỗi cập nhật thứ tự:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;
