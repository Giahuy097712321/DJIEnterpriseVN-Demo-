// server/routes/specsRoutes.js
const express = require('express');
const router = express.Router();
const SpecGroup = require('../models/SpecGroup');
const SpecGroupType = require('../models/SpecGroupType');
const SpecItem = require('../models/SpecItem');
const { Op } = require('sequelize');

// ============================================================
// 0. LẤY CÁC TÊN NHÓM ĐÃ CÓ (DISTINCT) — dùng cho combobox
//    GET /api/specs/groups/distinct
// ============================================================
router.get('/groups/distinct', async (req, res) => {
    try {
        const groupTypes = await SpecGroupType.findAll({
            attributes: ['group_type_id', 'group_title_vi', 'group_title_en'],
            order: [['group_title_vi', 'ASC']],
            raw: true,
        });
        res.json(groupTypes);
    } catch (error) {
        console.error("Lỗi lấy tên nhóm distinct:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 1. LẤY CÁC NHÓM SPEC THEO product_id
//    GET /api/specs/groups?product_id=1
// ============================================================
router.get('/groups', async (req, res) => {
    try {
        const { product_id } = req.query;
        if (!product_id) {
            return res.status(400).json({ message: "product_id là bắt buộc" });
        }

        const groups = await SpecGroup.findAll({
            where: { product_id },
            include: [{ model: SpecGroupType, as: 'group_type' }],
            order: [['sort_order', 'ASC']],
        });

        res.json(groups);
    } catch (error) {
        console.error("Lỗi lấy nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 2. LẤY CÁC ITEM SPEC THEO group_id
//    GET /api/specs/items?group_id=1
// ============================================================
router.get('/items', async (req, res) => {
    try {
        const { group_id } = req.query;
        if (!group_id) {
            return res.status(400).json({ message: "group_id là bắt buộc" });
        }

        const items = await SpecItem.findAll({
            where: { group_id },
            order: [['sort_order', 'ASC']],
        });

        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 3. LẤY TOÀN BỘ SPECS CỦA MỘT SẢN PHẨM (groups + items)
//    GET /api/specs/products/:product_id
// ============================================================
router.get('/products/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;

        const groups = await SpecGroup.findAll({
            where: { product_id },
            include: [{ model: SpecGroupType, as: 'group_type' }],
            order: [['sort_order', 'ASC']]
        });

        const groupIds = groups.map(g => g.group_id);

        const items = groupIds.length > 0
            ? await SpecItem.findAll({
                where: { group_id: { [Op.in]: groupIds } },
                order: [['sort_order', 'ASC']]
            })
            : [];

        const result = groups.map(group => ({
            ...group.toJSON(),
            items: items.filter(item => item.group_id === group.group_id)
        }));

        res.json(result);
    } catch (error) {
        console.error("Lỗi lấy specs sản phẩm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 4. LẤY MỘT NHÓM SPEC CỤ THỂ VỚI CÁC ITEM CỦA NÓ
//    GET /api/specs/groups/:group_id/items
// ============================================================
router.get('/groups/:group_id/items', async (req, res) => {
    try {
        const { group_id } = req.params;

        const group = await SpecGroup.findOne({ 
            where: { group_id },
            include: [{ model: SpecGroupType, as: 'group_type' }]
        });
        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy nhóm spec" });
        }

        const items = await SpecItem.findAll({
            where: { group_id },
            order: [['sort_order', 'ASC']]
        });

        res.json({ group, items });
    } catch (error) {
        console.error("Lỗi lấy group spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 5. THÊM NHÓM SPEC MỚI
//    POST /api/specs/groups
//    Body: { product_id, group_type_id, sort_order }
// ============================================================
router.post('/groups', async (req, res) => {
    try {
        const { product_id, group_type_id, sort_order } = req.body;

        if (!product_id || !group_type_id) {
            return res.status(400).json({ message: "product_id và group_type_id là bắt buộc" });
        }

        // Verify group_type_id exists
        const groupType = await SpecGroupType.findOne({ where: { group_type_id } });
        if (!groupType) {
            return res.status(404).json({ message: "Loại nhóm không tồn tại" });
        }

        // Tạo nhóm spec cho sản phẩm này
        const newGroup = await SpecGroup.create({
            product_id,
            group_type_id,
            sort_order: sort_order || 0
        });

        // Include group_type relationship khi trả về
        const groupWithType = await SpecGroup.findOne({ 
            where: { group_id: newGroup.group_id },
            include: [{ model: SpecGroupType, as: 'group_type' }]
        });

        res.status(201).json(groupWithType);
    } catch (error) {
        console.error("Lỗi tạo nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 6. THÊM ITEM SPEC MỚI
//    POST /api/specs/items
// ============================================================
router.post('/items', async (req, res) => {
    try {
        const { group_id, spec_title_vi, spec_title_en, spec_value_vi, spec_value_en, sort_order } = req.body;

        if (!group_id || !spec_title_vi) {
            return res.status(400).json({ message: "group_id và spec_title_vi là bắt buộc" });
        }

        const newItem = await SpecItem.create({
            group_id,
            spec_title_vi,
            spec_title_en: spec_title_en || null,
            spec_value_vi: spec_value_vi || null,
            spec_value_en: spec_value_en || null,
            sort_order: sort_order || 0
        });

        res.status(201).json(newItem);
    } catch (error) {
        console.error("Lỗi tạo item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 7. CẬP NHẬT NHÓM SPEC
//    PUT /api/specs/groups/:group_id
// ============================================================
router.put('/groups/:group_id', async (req, res) => {
    try {
        const { group_id } = req.params;
        const { group_type_id, sort_order } = req.body;

        const group = await SpecGroup.findOne({ where: { group_id } });
        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy nhóm spec" });
        }

        // Nếu update group_type_id, verify nó tồn tại
        if (group_type_id !== undefined && group_type_id !== group.group_type_id) {
            const groupType = await SpecGroupType.findOne({ where: { group_type_id } });
            if (!groupType) {
                return res.status(404).json({ message: "Loại nhóm không tồn tại" });
            }
        }

        await group.update({
            group_type_id: group_type_id !== undefined ? group_type_id : group.group_type_id,
            sort_order: sort_order !== undefined ? sort_order : group.sort_order
        });

        // Include group_type relationship khi trả về
        const updatedGroup = await SpecGroup.findOne({
            where: { group_id },
            include: [{ model: SpecGroupType, as: 'group_type' }]
        });

        res.json(updatedGroup);
    } catch (error) {
        console.error("Lỗi cập nhật nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 8. CẬP NHẬT ITEM SPEC
//    PUT /api/specs/items/:spec_id
// ============================================================
router.put('/items/:spec_id', async (req, res) => {
    try {
        const { spec_id } = req.params;
        const { spec_title_vi, spec_title_en, spec_value_vi, spec_value_en, sort_order } = req.body;

        const item = await SpecItem.findOne({ where: { spec_id } });
        if (!item) {
            return res.status(404).json({ message: "Không tìm thấy item spec" });
        }

        await item.update({
            spec_title_vi: spec_title_vi !== undefined ? spec_title_vi : item.spec_title_vi,
            spec_title_en: spec_title_en !== undefined ? spec_title_en : item.spec_title_en,
            spec_value_vi: spec_value_vi !== undefined ? spec_value_vi : item.spec_value_vi,
            spec_value_en: spec_value_en !== undefined ? spec_value_en : item.spec_value_en,
            sort_order: sort_order !== undefined ? sort_order : item.sort_order
        });

        res.json(item);
    } catch (error) {
        console.error("Lỗi cập nhật item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 9. XÓA NHÓM SPEC (xóa kèm tất cả items)
//    DELETE /api/specs/groups/:group_id
// ============================================================
router.delete('/groups/:group_id', async (req, res) => {
    try {
        const { group_id } = req.params;

        const group = await SpecGroup.findOne({ where: { group_id } });
        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy nhóm spec" });
        }

        await SpecItem.destroy({ where: { group_id } });
        await group.destroy();

        res.json({ message: "Xóa nhóm spec thành công" });
    } catch (error) {
        console.error("Lỗi xóa nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 10. XÓA ITEM SPEC
//     DELETE /api/specs/items/:spec_id
// ============================================================
router.delete('/items/:spec_id', async (req, res) => {
    try {
        const { spec_id } = req.params;

        const item = await SpecItem.findOne({ where: { spec_id } });
        if (!item) {
            return res.status(404).json({ message: "Không tìm thấy item spec" });
        }

        await item.destroy();
        res.json({ message: "Xóa item spec thành công" });
    } catch (error) {
        console.error("Lỗi xóa item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 11. CẬP NHẬT THỨ TỰ HÀNG LOẠT (Bulk reorder)
//     PUT /api/specs/reorder
// ============================================================
router.put('/reorder', async (req, res) => {
    try {
        const { groups, items } = req.body;

        if (groups && Array.isArray(groups)) {
            for (const g of groups) {
                await SpecGroup.update(
                    { sort_order: g.sort_order },
                    { where: { group_id: g.group_id } }
                );
            }
        }

        if (items && Array.isArray(items)) {
            for (const i of items) {
                await SpecItem.update(
                    { sort_order: i.sort_order },
                    { where: { spec_id: i.spec_id } }
                );
            }
        }

        res.json({ message: "Cập nhật thứ tự thành công" });
    } catch (error) {
        console.error("Lỗi cập nhật thứ tự:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;
