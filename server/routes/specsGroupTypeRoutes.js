// server/routes/specsGroupTypeRoutes.js
const express = require('express');
const router = express.Router();
const SpecGroupType = require('../models/SpecGroupType');
const SpecItemType = require('../models/SpecItemType');
const GroupTypeItemType = require('../models/GroupTypeItemType');
const SpecGroup = require('../models/SpecGroup');
const { Op } = require('sequelize');

// ============================================================
// 1. LẤY TẤT CẢ LOẠI NHÓM (kèm item_types)
//    GET /api/group-types
// ============================================================
router.get('/', async (req, res) => {
    try {
        const groupTypes = await SpecGroupType.findAll({
            include: [{
                model: SpecItemType,
                as: 'item_types',
                through: { attributes: ['sort_order'] },
            }],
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
        const { group_title_vi, group_title_en, sort_order, show_on_comparison, show_on_specs } = req.body;

        const titleVi = group_title_vi ? group_title_vi.trim() : null;
        const titleEn = group_title_en ? group_title_en.trim() : null;

        if (!titleVi && !titleEn) {
            return res.status(400).json({ message: "Vui lòng nhập tên nhóm (Tiếng Việt hoặc Tiếng Anh)" });
        }

        // Check tên đã tồn tại - chỉ kiểm tra nếu có giá trị
        if (titleVi) {
            const existingVi = await SpecGroupType.findOne({
                where: { group_title_vi: titleVi }
            });
            if (existingVi) {
                return res.status(409).json({ message: "Tên loại nhóm (VI) này đã tồn tại" });
            }
        }

        if (titleEn) {
            const existingEn = await SpecGroupType.findOne({
                where: { group_title_en: titleEn }
            });
            if (existingEn) {
                return res.status(409).json({ message: "Tên loại nhóm (EN) này đã tồn tại" });
            }
        }

        const newGroupType = await SpecGroupType.create({
            group_title_vi: titleVi,
            group_title_en: titleEn,
            sort_order: sort_order || 0,
            show_on_comparison: show_on_comparison !== undefined ? show_on_comparison : true,
            show_on_specs: show_on_specs !== undefined ? show_on_specs : true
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
//    Nếu đổi tên EN trùng với loại nhóm khác → tự động gộp vào
//    loại nhóm đã tồn tại (ID nhỏ hơn = tạo trước), chuyển hết
//    spec_groups + group_type_item_types sang, rồi xóa loại nhóm cũ.
// ============================================================
router.put('/:group_type_id', async (req, res) => {
    try {
        const { group_type_id } = req.params;
        const { group_title_vi, group_title_en, sort_order, show_on_comparison, show_on_specs } = req.body;

        const groupType = await SpecGroupType.findOne({
            where: { group_type_id }
        });

        if (!groupType) {
            return res.status(404).json({ message: "Không tìm thấy loại nhóm" });
        }

        const titleVi = group_title_vi ? group_title_vi.trim() : null;
        const titleEn = group_title_en ? group_title_en.trim() : null;

        // Check at least one title is provided
        if (!titleVi && !titleEn) {
            return res.status(400).json({ message: "Vui lòng nhập tên nhóm (Tiếng Việt hoặc Tiếng Anh)" });
        }

        // ─── Kiểm tra EN để auto-merge (luôn check, kể cả EN không đổi) ───
        let willMerge = false;
        const finalEn = titleEn || groupType.group_title_en;
        if (finalEn) {
            const existingEn = await SpecGroupType.findOne({
                where: {
                    group_title_en: finalEn,
                    group_type_id: { [Op.ne]: parseInt(group_type_id) }
                }
            });

            if (existingEn) {
                willMerge = true;

                // ─── AUTO-MERGE: gộp vào loại nhóm cũ hơn (ID nhỏ hơn) ───
                const keepType = existingEn.group_type_id < groupType.group_type_id ? existingEn : groupType;
                const removeType = existingEn.group_type_id < groupType.group_type_id ? groupType : existingEn;
                const keepId = keepType.group_type_id;
                const removeId = removeType.group_type_id;

                console.log(`Auto-merge GroupType: keeping #${keepId}, removing #${removeId} (EN: "${titleEn}")`);

                // 1. Chuyển tất cả spec_groups sang loại nhóm giữ lại
                await SpecGroup.update(
                    { group_type_id: keepId },
                    { where: { group_type_id: removeId } }
                );

                // 2. Chuyển group_type_item_types (tránh duplicate)
                const keepLinks = await GroupTypeItemType.findAll({ where: { group_type_id: keepId } });
                const keepItemTypeIds = new Set(keepLinks.map(l => l.spec_item_type_id));

                const removeLinks = await GroupTypeItemType.findAll({ where: { group_type_id: removeId } });
                for (const link of removeLinks) {
                    if (!keepItemTypeIds.has(link.spec_item_type_id)) {
                        await link.update({ group_type_id: keepId });
                        keepItemTypeIds.add(link.spec_item_type_id);
                    }
                }
                // Xóa các liên kết còn lại của loại nhóm bị xóa
                await GroupTypeItemType.destroy({ where: { group_type_id: removeId } });

                // 3. Xóa loại nhóm trùng
                await removeType.destroy();

                // 4. Trả về loại nhóm đã giữ lại (reload)
                const merged = await SpecGroupType.findOne({
                    where: { group_type_id: keepId },
                    include: [{
                        model: SpecItemType,
                        as: 'item_types',
                        through: { attributes: ['sort_order'] },
                    }],
                });

                return res.json({
                    ...merged.toJSON(),
                    merged: true,
                    merged_from: removeId,
                    merged_into: keepId
                });
            }
        }

        // Nếu không merge, check trùng tên VI (bỏ qua nếu đang merge)
        if (!willMerge && titleVi && titleVi.toLowerCase() !== (groupType.group_title_vi || '').toLowerCase()) {
            const existing = await SpecGroupType.findOne({
                where: {
                    group_title_vi: titleVi,
                    group_type_id: { [Op.ne]: parseInt(group_type_id) }
                }
            });
            if (existing) {
                return res.status(409).json({ message: "Tên loại nhóm (VI) này đã tồn tại" });
            }
        }

        await groupType.update({
            group_title_vi: titleVi,
            group_title_en: titleEn,
            sort_order: sort_order !== undefined ? sort_order : groupType.sort_order,
            show_on_comparison: show_on_comparison !== undefined ? show_on_comparison : groupType.show_on_comparison,
            show_on_specs: show_on_specs !== undefined ? show_on_specs : groupType.show_on_specs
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

// ============================================================
// 7. LẤY ITEM TYPES CỦA MỘT GROUP TYPE
//    GET /api/group-types/:group_type_id/item-types
// ============================================================
router.get('/:group_type_id/item-types', async (req, res) => {
    try {
        const { group_type_id } = req.params;

        const groupType = await SpecGroupType.findOne({
            where: { group_type_id },
            include: [{
                model: SpecItemType,
                as: 'item_types',
                through: { attributes: ['sort_order'] },
            }],
        });

        if (!groupType) {
            return res.status(404).json({ message: "Không tìm thấy loại nhóm" });
        }

        res.json(groupType.item_types || []);
    } catch (error) {
        console.error("Lỗi lấy item types của group type:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 8. CẬP NHẬT DANH SÁCH ITEM TYPES CỦA MỘT GROUP TYPE
//    PUT /api/group-types/:group_type_id/item-types
//    Body: { item_type_ids: [1, 2, 3] }
// ============================================================
router.put('/:group_type_id/item-types', async (req, res) => {
    try {
        const { group_type_id } = req.params;
        const { item_type_ids } = req.body;

        const groupType = await SpecGroupType.findOne({
            where: { group_type_id }
        });

        if (!groupType) {
            return res.status(404).json({ message: "Không tìm thấy loại nhóm" });
        }

        if (!Array.isArray(item_type_ids)) {
            return res.status(400).json({ message: "item_type_ids phải là mảng" });
        }

        // Xóa tất cả liên kết cũ
        await GroupTypeItemType.destroy({
            where: { group_type_id }
        });

        // Tạo liên kết mới với sort_order
        if (item_type_ids.length > 0) {
            const records = item_type_ids.map((spec_item_type_id, index) => ({
                group_type_id,
                spec_item_type_id,
                sort_order: index,
            }));
            await GroupTypeItemType.bulkCreate(records);
        }

        // Trả về group type kèm item_types mới
        const updated = await SpecGroupType.findOne({
            where: { group_type_id },
            include: [{
                model: SpecItemType,
                as: 'item_types',
                through: { attributes: ['sort_order'] },
            }],
        });

        res.json(updated);
    } catch (error) {
        console.error("Lỗi cập nhật item types:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;
