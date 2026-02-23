// server/routes/specsRoutes.js
const express = require('express');
const router = express.Router();
const SpecGroup = require('../models/SpecGroup');
const SpecItem = require('../models/SpecItem');
const { Op } = require('sequelize');

// 1. API lấy các nhóm spec theo product_id
// URL: /api/specs/groups?product_id=1
router.get('/groups', async (req, res) => {
    try {
        const { product_id } = req.query;
        
        if (!product_id) {
            return res.status(400).json({ message: "product_id là bắt buộc" });
        }

        const groups = await SpecGroup.findAll({
            where: { product_id },
            order: [['sort_order', 'ASC']],
            attributes: ['group_id', 'product_id', 'group_title', 'sort_order']
        });

        res.json(groups);
    } catch (error) {
        console.error("Lỗi lấy nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 2. API lấy các item spec theo group_id
// URL: /api/specs/items?group_id=1
router.get('/items', async (req, res) => {
    try {
        const { group_id } = req.query;
        
        if (!group_id) {
            return res.status(400).json({ message: "group_id là bắt buộc" });
        }

        const items = await SpecItem.findAll({
            where: { group_id },
            order: [['sort_order', 'ASC']],
            attributes: ['spec_id', 'group_id', 'spec_title', 'spec_value', 'sort_order']
        });

        res.json(items);
    } catch (error) {
        console.error("Lỗi lấy item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 3. API lấy toàn bộ specs của một sản phẩm (groups + items)
// URL: /api/specs/products/1
router.get('/products/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;

        const groups = await SpecGroup.findAll({
            where: { product_id },
            order: [['sort_order', 'ASC']]
        });

        // Lấy tất cả group_id từ groups vừa tìm
        const groupIds = groups.map(g => g.group_id);

        const items = await SpecItem.findAll({
            where: {
                group_id: {
                    [Op.in]: groupIds
                }
            },
            order: [['sort_order', 'ASC']]
        });

        // Cấu trúc dữ liệu trả về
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

// 4. API lấy một nhóm spec cụ thể với các item của nó
// URL: /api/specs/groups/1/items
router.get('/groups/:group_id/items', async (req, res) => {
    try {
        const { group_id } = req.params;

        const group = await SpecGroup.findOne({
            where: { group_id }
        });

        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy nhóm spec" });
        }

        const items = await SpecItem.findAll({
            where: { group_id },
            order: [['sort_order', 'ASC']]
        });

        res.json({
            group,
            items
        });
    } catch (error) {
        console.error("Lỗi lấy group spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 5. API thêm nhóm spec mới (Admin)
// URL: POST /api/specs/groups
router.post('/groups', async (req, res) => {
    try {
        const { product_id, group_title, sort_order } = req.body;

        if (!product_id || !group_title) {
            return res.status(400).json({ message: "product_id và group_title là bắt buộc" });
        }

        const newGroup = await SpecGroup.create({
            product_id,
            group_title,
            sort_order: sort_order || 0
        });

        res.status(201).json(newGroup);
    } catch (error) {
        console.error("Lỗi tạo nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 6. API thêm item spec mới (Admin)
// URL: POST /api/specs/items
router.post('/items', async (req, res) => {
    try {
        const { group_id, spec_title, spec_value, sort_order } = req.body;

        if (!group_id || !spec_title) {
            return res.status(400).json({ message: "group_id và spec_title là bắt buộc" });
        }

        const newItem = await SpecItem.create({
            group_id,
            spec_title,
            spec_value: spec_value || null,
            sort_order: sort_order || 0
        });

        res.status(201).json(newItem);
    } catch (error) {
        console.error("Lỗi tạo item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 7. API cập nhật nhóm spec (Admin)
// URL: PUT /api/specs/groups/1
router.put('/groups/:group_id', async (req, res) => {
    try {
        const { group_id } = req.params;
        const { group_title, sort_order } = req.body;

        const group = await SpecGroup.findOne({
            where: { group_id }
        });

        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy nhóm spec" });
        }

        await group.update({
            group_title: group_title || group.group_title,
            sort_order: sort_order !== undefined ? sort_order : group.sort_order
        });

        res.json(group);
    } catch (error) {
        console.error("Lỗi cập nhật nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 8. API cập nhật item spec (Admin)
// URL: PUT /api/specs/items/1
router.put('/items/:spec_id', async (req, res) => {
    try {
        const { spec_id } = req.params;
        const { spec_title, spec_value, sort_order } = req.body;

        const item = await SpecItem.findOne({
            where: { spec_id }
        });

        if (!item) {
            return res.status(404).json({ message: "Không tìm thấy item spec" });
        }

        await item.update({
            spec_title: spec_title || item.spec_title,
            spec_value: spec_value !== undefined ? spec_value : item.spec_value,
            sort_order: sort_order !== undefined ? sort_order : item.sort_order
        });

        res.json(item);
    } catch (error) {
        console.error("Lỗi cập nhật item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 9. API xóa nhóm spec (Admin)
// URL: DELETE /api/specs/groups/1
router.delete('/groups/:group_id', async (req, res) => {
    try {
        const { group_id } = req.params;

        const group = await SpecGroup.findOne({
            where: { group_id }
        });

        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy nhóm spec" });
        }

        // Xóa tất cả items của nhóm này trước
        await SpecItem.destroy({
            where: { group_id }
        });

        // Xóa nhóm
        await group.destroy();

        res.json({ message: "Xóa nhóm spec thành công" });
    } catch (error) {
        console.error("Lỗi xóa nhóm spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 10. API xóa item spec (Admin)
// URL: DELETE /api/specs/items/1
router.delete('/items/:spec_id', async (req, res) => {
    try {
        const { spec_id } = req.params;

        const item = await SpecItem.findOne({
            where: { spec_id }
        });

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

module.exports = router;
