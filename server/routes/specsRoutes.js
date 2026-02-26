// server/routes/specsRoutes.js
const express = require('express');
const router = express.Router();
const SpecGroup = require('../models/SpecGroup');
const SpecGroupType = require('../models/SpecGroupType');
const SpecItem = require('../models/SpecItem');
const SpecItemType = require('../models/SpecItemType');
const { Op } = require('sequelize');

// ============================================================
// 0. LẤY CÁC TÊN NHÓM ĐÃ CÓ (DISTINCT) — dùng cho combobox
//    GET /api/specs/groups/distinct
// ============================================================
router.get('/groups/distinct', async (req, res) => {
    try {
        const groupTypes = await SpecGroupType.findAll({
            attributes: ['group_type_id', 'group_title_vi', 'group_title_en'],
            include: [{
                model: SpecItemType,
                as: 'item_types',
                attributes: ['spec_item_type_id', 'spec_title_vi', 'spec_title_en'],
                through: { attributes: ['sort_order'] },
            }],
            order: [['group_title_vi', 'ASC']],
        });
        res.json(groupTypes);
    } catch (error) {
        console.error("Lỗi lấy tên nhóm distinct:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 0.5. LẤY CÁC TÊN ITEM ĐÃ CÓ (DISTINCT) — dùng cho combobox
//      GET /api/specs/items/types/distinct
// ============================================================
router.get('/items/types/distinct', async (req, res) => {
    try {
        const itemTypes = await SpecItemType.findAll({
            attributes: ['spec_item_type_id', 'spec_title_vi', 'spec_title_en'],
            order: [['spec_title_vi', 'ASC']],
            raw: true,
        });
        res.json(itemTypes);
    } catch (error) {
        console.error("Lỗi lấy tên item type distinct:", error);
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
            include: [{ model: SpecItemType, as: 'item_type' }],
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
//    Query params:
//      - view=comparison : chỉ lấy specs có show_on_comparison = true (cả global và per-product)
//      - view=specs : chỉ lấy specs có show_on_specs = true (cả global và per-product)
//      - (không có view) : lấy tất cả (cho admin)
// ============================================================
router.get('/products/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;
        const { view } = req.query;

        // Build where clause for groups (per-product filtering)
        const groupWhere = { product_id };
        // Build where clause for group types (global filtering)
        const groupTypeWhere = {};
        
        if (view === 'comparison') {
            groupWhere.show_on_comparison = true;
            groupTypeWhere.show_on_comparison = true;
        } else if (view === 'specs') {
            groupWhere.show_on_specs = true;
            groupTypeWhere.show_on_specs = true;
        }

        // Build where clause for items (per-product filtering)
        const itemWhere = {};
        // Build where clause for item types (global filtering)
        const itemTypeWhere = {};
        
        if (view === 'comparison') {
            itemWhere.show_on_comparison = true;
            itemTypeWhere.show_on_comparison = true;
        } else if (view === 'specs') {
            itemWhere.show_on_specs = true;
            itemTypeWhere.show_on_specs = true;
        }

        const groups = await SpecGroup.findAll({
            where: groupWhere,
            include: [{ 
                model: SpecGroupType, 
                as: 'group_type',
                where: Object.keys(groupTypeWhere).length > 0 ? groupTypeWhere : undefined,
            }],
            order: [['sort_order', 'ASC']]
        });

        const groupIds = groups.map(g => g.group_id);

        // Build items where clause
        const itemsWhereClause = { group_id: { [Op.in]: groupIds } };
        if (view === 'comparison') {
            itemsWhereClause.show_on_comparison = true;
        } else if (view === 'specs') {
            itemsWhereClause.show_on_specs = true;
        }

        const items = groupIds.length > 0
            ? await SpecItem.findAll({
                where: itemsWhereClause,
                include: [{ 
                    model: SpecItemType, 
                    as: 'item_type',
                    where: Object.keys(itemTypeWhere).length > 0 ? itemTypeWhere : undefined,
                }],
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
            include: [{ model: SpecItemType, as: 'item_type' }],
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
//    Body: { group_id, spec_item_type_id, spec_value_vi, spec_value_en, sort_order }
// ============================================================
router.post('/items', async (req, res) => {
    try {
        const { group_id, spec_item_type_id, spec_value_vi, spec_value_en, sort_order } = req.body;

        if (!group_id || !spec_item_type_id) {
            return res.status(400).json({ message: "group_id và spec_item_type_id là bắt buộc" });
        }

        // Kiểm tra item_type có tồn tại không
        const itemType = await SpecItemType.findOne({ where: { spec_item_type_id } });
        if (!itemType) {
            return res.status(404).json({ message: "Loại item không tồn tại" });
        }

        const newItem = await SpecItem.create({
            group_id,
            spec_item_type_id,
            spec_value_vi: spec_value_vi || null,
            spec_value_en: spec_value_en || null,
            sort_order: sort_order || 0
        });

        // Include item_type relationship khi trả về
        const itemWithType = await SpecItem.findOne({
            where: { spec_id: newItem.spec_id },
            include: [{ model: SpecItemType, as: 'item_type' }]
        });

        res.status(201).json(itemWithType);
    } catch (error) {
        console.error("Lỗi tạo item spec:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 6.5 CẬP NHẬT HÀNG LOẠT SORT_ORDER CỦA ITEMS
//    PUT /api/specs/items/batch-update-order
//    Body: { items: [{ spec_id, sort_order }, ...] }
// ============================================================
// ============================================================
// 7. CẬP NHẬT NHÓM SPEC
//    PUT /api/specs/groups/:group_id
// ============================================================
router.put('/groups/:group_id', async (req, res) => {
    try {
        const { group_id } = req.params;
        const { group_type_id, sort_order, show_on_comparison, show_on_specs } = req.body;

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
            sort_order: sort_order !== undefined ? sort_order : group.sort_order,
            show_on_comparison: show_on_comparison !== undefined ? show_on_comparison : group.show_on_comparison,
            show_on_specs: show_on_specs !== undefined ? show_on_specs : group.show_on_specs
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
// 7.5 CẬP NHẬT HÀNG LOẠT SORT_ORDER CỦA ITEMS
//    PUT /api/specs/items/batch-update-order
//    Body: { items: [{ spec_id, sort_order }, ...] }
// ============================================================
router.put('/items/batch-update-order', async (req, res) => {
    try {
        const { items } = req.body;
        
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: "Invalid items array" });
        }

        // Update sort_order for each item
        await Promise.all(
            items.map(({ spec_id, sort_order }) =>
                SpecItem.update({ sort_order }, { where: { spec_id } })
            )
        );

        res.json({ success: true, message: "Cập nhật thứ tự thành công" });
    } catch (error) {
        console.error("Lỗi cập nhật thứ tự:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 8. CẬP NHẬT ITEM SPEC
//    PUT /api/specs/items/:spec_id
//    Body: { spec_item_type_id, spec_value_vi, spec_value_en, sort_order }
// ============================================================
router.put('/items/:spec_id', async (req, res) => {
    try {
        const { spec_id } = req.params;
        const { spec_item_type_id, spec_value_vi, spec_value_en, sort_order, show_on_comparison, show_on_specs } = req.body;

        const item = await SpecItem.findOne({ where: { spec_id } });
        if (!item) {
            return res.status(404).json({ message: "Không tìm thấy item spec" });
        }

        // Nếu update spec_item_type_id, verify nó tồn tại
        if (spec_item_type_id !== undefined && spec_item_type_id !== item.spec_item_type_id) {
            const itemType = await SpecItemType.findOne({ where: { spec_item_type_id } });
            if (!itemType) {
                return res.status(404).json({ message: "Loại item không tồn tại" });
            }
        }

        await item.update({
            spec_item_type_id: spec_item_type_id !== undefined ? spec_item_type_id : item.spec_item_type_id,
            spec_value_vi: spec_value_vi !== undefined ? spec_value_vi : item.spec_value_vi,
            spec_value_en: spec_value_en !== undefined ? spec_value_en : item.spec_value_en,
            sort_order: sort_order !== undefined ? sort_order : item.sort_order,
            show_on_comparison: show_on_comparison !== undefined ? show_on_comparison : item.show_on_comparison,
            show_on_specs: show_on_specs !== undefined ? show_on_specs : item.show_on_specs
        });

        // Include item_type relationship khi trả về
        const updatedItem = await SpecItem.findOne({
            where: { spec_id },
            include: [{ model: SpecItemType, as: 'item_type' }]
        });

        res.json(updatedItem);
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

// ============================================================
// 12. SO SÁNH SPECS GIỮA NHIỀU SẢN PHẨM
//     GET /api/specs/compare?ids=1,2,3
//     Trả về dữ liệu được tổ chức theo group_type → item_type
//     để hiển thị bảng so sánh trực quan
// ============================================================
router.get('/compare', async (req, res) => {
    try {
        const { ids } = req.query;
        if (!ids) {
            return res.status(400).json({ message: "Thiếu tham số ids" });
        }

        const productIds = ids.split(',').map(Number).filter(id => !isNaN(id));
        if (productIds.length < 2) {
            return res.status(400).json({ message: "Cần ít nhất 2 sản phẩm để so sánh" });
        }

        // 1. Lấy thông tin sản phẩm
        const ProductItem = require('../models/ProductItem');
        const products = await ProductItem.findAll({
            where: { id: { [Op.in]: productIds } },
            attributes: ['id', 'name', 'image', 'series'],
            raw: true,
        });

        // 2. Lấy tất cả spec groups của các sản phẩm (chỉ lấy specs có show_on_comparison = true ở cả global và per-product)
        const groups = await SpecGroup.findAll({
            where: { 
                product_id: { [Op.in]: productIds },
                show_on_comparison: true
            },
            include: [{ 
                model: SpecGroupType, 
                as: 'group_type',
                where: { show_on_comparison: true }
            }],
            order: [['sort_order', 'ASC']],
        });

        const groupIds = groups.map(g => g.group_id);

        // 3. Lấy tất cả spec items (chỉ lấy specs có show_on_comparison = true ở cả global và per-product)
        const items = groupIds.length > 0
            ? await SpecItem.findAll({
                where: { 
                    group_id: { [Op.in]: groupIds },
                    show_on_comparison: true
                },
                include: [{ 
                    model: SpecItemType, 
                    as: 'item_type',
                    where: { show_on_comparison: true }
                }],
                order: [['sort_order', 'ASC']],
            })
            : [];

        // 4. Tạo map: product_id -> group_type_id -> spec_item_type_id -> value
        const specMap = {};
        const allGroupTypeIds = new Set();
        const allItemTypeIds = new Set();

        for (const group of groups) {
            const pid = group.product_id;
            const gtId = group.group_type_id;
            if (!gtId) continue;

            allGroupTypeIds.add(gtId);

            if (!specMap[pid]) specMap[pid] = {};
            if (!specMap[pid][gtId]) specMap[pid][gtId] = {};

            const groupItems = items.filter(it => it.group_id === group.group_id);
            for (const item of groupItems) {
                const itId = item.spec_item_type_id;
                if (!itId) continue;

                allItemTypeIds.add(itId);
                specMap[pid][gtId][itId] = {
                    spec_value_vi: item.spec_value_vi || '',
                    spec_value_en: item.spec_value_en || '',
                };
            }
        }

        // 5. Lấy thông tin group types và item types đã sử dụng (chỉ lấy show_on_comparison = true)
        const groupTypesUsed = await SpecGroupType.findAll({
            where: { 
                group_type_id: { [Op.in]: [...allGroupTypeIds] },
                show_on_comparison: true
            },
            order: [['sort_order', 'ASC']],
            raw: true,
        });

        const itemTypesUsed = await SpecItemType.findAll({
            where: { 
                spec_item_type_id: { [Op.in]: [...allItemTypeIds] },
                show_on_comparison: true
            },
            order: [['sort_order', 'ASC']],
            raw: true,
        });

        // 6. Lấy item types thuộc mỗi group type (từ junction table)
        const GroupTypeItemType = require('../models/GroupTypeItemType');
        const junctions = await GroupTypeItemType.findAll({
            where: { group_type_id: { [Op.in]: [...allGroupTypeIds] } },
            order: [['sort_order', 'ASC']],
            raw: true,
        });

        // Map group_type_id -> ordered item_type_ids
        const groupTypeItemMap = {};
        for (const j of junctions) {
            if (!groupTypeItemMap[j.group_type_id]) groupTypeItemMap[j.group_type_id] = [];
            groupTypeItemMap[j.group_type_id].push(j.spec_item_type_id);
        }

        // 7. Tổ chức kết quả theo cấu trúc dễ render
        const comparisonData = groupTypesUsed.map(gt => {
            // Item types cho group này: ưu tiên junction, fallback cho tất cả items có data
            let relevantItemTypeIds = groupTypeItemMap[gt.group_type_id] || [];
            
            // Bổ sung item types có data nhưng chưa trong junction
            const itemTypesWithData = new Set();
            for (const pid of productIds) {
                const gtData = specMap[pid]?.[gt.group_type_id];
                if (gtData) {
                    Object.keys(gtData).forEach(id => itemTypesWithData.add(Number(id)));
                }
            }
            for (const id of itemTypesWithData) {
                if (!relevantItemTypeIds.includes(id)) {
                    relevantItemTypeIds.push(id);
                }
            }

            const itemTypesMap = {};
            for (const it of itemTypesUsed) {
                itemTypesMap[it.spec_item_type_id] = it;
            }

            const rows = relevantItemTypeIds
                .filter(itId => itemTypesMap[itId])
                .map(itId => {
                    const itemType = itemTypesMap[itId];
                    const values = {};
                    for (const pid of productIds) {
                        values[pid] = specMap[pid]?.[gt.group_type_id]?.[itId] || {
                            spec_value_vi: '',
                            spec_value_en: '',
                        };
                    }
                    return {
                        spec_item_type_id: itId,
                        spec_title_vi: itemType.spec_title_vi,
                        spec_title_en: itemType.spec_title_en,
                        values, // { product_id: { spec_value_vi, spec_value_en } }
                    };
                });

            return {
                group_type_id: gt.group_type_id,
                group_title_vi: gt.group_title_vi,
                group_title_en: gt.group_title_en,
                rows,
            };
        }).filter(gt => gt.rows.length > 0); // Chỉ trả về groups có data

        res.json({
            products,
            comparison: comparisonData,
        });
    } catch (error) {
        console.error("Lỗi so sánh specs:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;
