// server/routes/specsRoutes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const XLSX = require('xlsx');
const SpecGroup = require('../models/SpecGroup');
const SpecGroupType = require('../models/SpecGroupType');
const SpecItem = require('../models/SpecItem');
const SpecItemType = require('../models/SpecItemType');
const { Op } = require('sequelize');

// ─── TRANSLATION HELPER ────────────────────────────────────
// Uses google-translate-api-x for auto-translation
let translate;
try {
    translate = require('google-translate-api-x');
} catch (e) {
    console.warn('google-translate-api-x not installed. Auto-translate will be disabled.');
}

/**
 * Translate text from one language to another
 * @param {string} text - Text to translate
 * @param {string} from - Source language code (e.g. 'en', 'vi', 'auto')
 * @param {string} to - Target language code (e.g. 'en', 'vi')
 * @returns {Promise<string>} Translated text
 */
async function translateText(text, from = 'auto', to = 'vi') {
    if (!text || !text.trim()) return '';
    if (!translate) return text; // fallback: return original if no translate lib
    
    try {
        const result = await translate(text, { from, to });
        return result.text || text;
    } catch (err) {
        console.error(`Translation error (${from}->${to}):`, err.message);
        return text; // fallback: return original on error
    }
}

/**
 * Batch translate multiple texts
 * @param {string[]} texts - Array of texts to translate
 * @param {string} from - Source language code
 * @param {string} to - Target language code
 * @returns {Promise<string[]>} Array of translated texts
 */
async function batchTranslate(texts, from = 'auto', to = 'vi') {
    if (!translate || !texts || texts.length === 0) return texts;
    
    // Filter out empty strings and track their indices
    const nonEmptyIndices = [];
    const nonEmptyTexts = [];
    texts.forEach((t, i) => {
        if (t && t.trim()) {
            nonEmptyIndices.push(i);
            nonEmptyTexts.push(t);
        }
    });
    
    if (nonEmptyTexts.length === 0) return texts;
    
    try {
        // Translate in batches of 20 to avoid rate limits
        const batchSize = 20;
        const results = [...texts]; // copy original
        
        for (let i = 0; i < nonEmptyTexts.length; i += batchSize) {
            const batch = nonEmptyTexts.slice(i, i + batchSize);
            const translations = await Promise.all(
                batch.map(t => translateText(t, from, to))
            );
            translations.forEach((translated, j) => {
                const originalIdx = nonEmptyIndices[i + j];
                results[originalIdx] = translated;
            });
            
            // Small delay between batches to avoid rate limiting
            if (i + batchSize < nonEmptyTexts.length) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
        
        return results;
    } catch (err) {
        console.error('Batch translation error:', err.message);
        return texts; // fallback
    }
}

// Multer config for file upload (memory storage)
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (req, file, cb) => {
        const allowed = ['.xlsx', '.xls', '.csv'];
        const ext = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
        if (allowed.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Chỉ hỗ trợ file .xlsx, .xls, .csv'));
        }
    }
});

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
// 8b. XÓA HÀNG LOẠT NHÓM SPEC
//     POST /api/specs/groups/bulk-delete
// ============================================================
router.post('/groups/bulk-delete', async (req, res) => {
    try {
        const { group_ids } = req.body;
        if (!Array.isArray(group_ids) || group_ids.length === 0) {
            return res.status(400).json({ message: "Danh sách group_ids không hợp lệ" });
        }

        // Xóa tất cả items trong các nhóm
        await SpecItem.destroy({ where: { group_id: { [Op.in]: group_ids } } });
        // Xóa các nhóm
        const deletedCount = await SpecGroup.destroy({ where: { group_id: { [Op.in]: group_ids } } });

        res.json({ message: `Đã xóa ${deletedCount} nhóm thông số`, deletedCount });
    } catch (error) {
        console.error("Lỗi xóa hàng loạt nhóm:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ============================================================
// 8c. XÓA HÀNG LOẠT ITEM SPEC
//     POST /api/specs/items/bulk-delete
// ============================================================
router.post('/items/bulk-delete', async (req, res) => {
    try {
        const { spec_ids } = req.body;
        if (!Array.isArray(spec_ids) || spec_ids.length === 0) {
            return res.status(400).json({ message: "Danh sách spec_ids không hợp lệ" });
        }

        const deletedCount = await SpecItem.destroy({ where: { spec_id: { [Op.in]: spec_ids } } });

        res.json({ message: `Đã xóa ${deletedCount} thông số`, deletedCount });
    } catch (error) {
        console.error("Lỗi xóa hàng loạt items:", error);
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

// ============================================================
// GET SHEET NAMES FROM EXCEL FILE
// POST /api/specs/sheets
// ============================================================
router.post('/sheets', upload.single('file'), (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ message: "Không có file" });
        }
        const workbook = XLSX.read(file.buffer, { type: 'buffer' });
        // Return sheets with info about whether they have data
        const sheets = workbook.SheetNames.map(name => {
            const sheet = workbook.Sheets[name];
            return {
                name,
                hasData: !!sheet['!ref']
            };
        });
        res.json({ 
            sheets: sheets.filter(s => s.hasData).map(s => s.name),
            allSheets: sheets
        });
    } catch (error) {
        console.error("Lỗi đọc sheets:", error);
        res.status(500).json({ message: "Lỗi đọc file" });
    }
});

// ============================================================
// TRANSLATE TEXT
// POST /api/specs/translate
// Body: { text: string | string[], from: 'en'|'vi'|'auto', to: 'en'|'vi' }
// ============================================================
router.post('/translate', async (req, res) => {
    try {
        const { text, from = 'auto', to = 'vi' } = req.body;
        
        if (!text) {
            return res.status(400).json({ message: 'Vui lòng cung cấp text để dịch' });
        }

        if (!translate) {
            return res.status(503).json({ message: 'Dịch tự động chưa được cài đặt trên server' });
        }

        if (Array.isArray(text)) {
            const translated = await batchTranslate(text, from, to);
            return res.json({ translated });
        } else {
            const translated = await translateText(text, from, to);
            return res.json({ translated });
        }
    } catch (error) {
        console.error("Lỗi dịch:", error);
        res.status(500).json({ message: "Lỗi server khi dịch" });
    }
});

// ============================================================
// BULK IMPORT SPECS FROM EXCEL/CSV
// POST /api/specs/import/:product_id
// File format: Excel/CSV với các cột:
//   - group_name_vi (Tên nhóm tiếng Việt - bắt buộc)
//   - group_name_en (Tên nhóm tiếng Anh - tùy chọn)
//   - spec_name_vi (Tên thông số tiếng Việt - bắt buộc)
//   - spec_name_en (Tên thông số tiếng Anh - tùy chọn)
//   - value_vi (Giá trị tiếng Việt - tùy chọn)
//   - value_en (Giá trị tiếng Anh - tùy chọn)
// ============================================================
router.post('/import/:product_id', upload.single('file'), async (req, res) => {
    try {
        const { product_id } = req.params;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ message: "Vui lòng tải lên file Excel/CSV" });
        }

        // Debug: log file info
        console.log("Import - File info:", {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            bufferLength: file.buffer ? file.buffer.length : 'NO BUFFER'
        });

        if (!file.buffer || file.buffer.length === 0) {
            return res.status(400).json({ message: "File rỗng hoặc không thể đọc buffer" });
        }

        // Parse file - handle CSV separately
        let workbook;
        const isCSV = file.originalname.toLowerCase().endsWith('.csv');
        
        if (isCSV) {
            const csvText = file.buffer.toString('utf-8');
            workbook = XLSX.read(csvText, { type: 'string' });
        } else {
            workbook = XLSX.read(file.buffer, { type: 'buffer' });
        }
        
        console.log("Import - Sheet names:", workbook.SheetNames);
        
        // Allow selecting sheet via query param, otherwise find first non-empty sheet
        const requestedSheet = req.body?.sheet || req.query?.sheet;
        let sheetName;
        
        if (requestedSheet) {
            sheetName = workbook.SheetNames.find(s => s === requestedSheet);
            if (!sheetName) {
                return res.status(400).json({ 
                    message: `Sheet "${requestedSheet}" không tồn tại`, 
                    sheets: workbook.SheetNames 
                });
            }
        } else {
            // Find first sheet that has data (skip empty sheets)
            for (const name of workbook.SheetNames) {
                const s = workbook.Sheets[name];
                if (s['!ref']) {
                    sheetName = name;
                    break;
                }
            }
            if (!sheetName) {
                return res.status(400).json({ 
                    message: "Tất cả sheet đều trống",
                    sheets: workbook.SheetNames 
                });
            }
        }
        
        console.log("Import - Using sheet:", sheetName);
        
        const sheet = workbook.Sheets[sheetName];

        // Debug: log sheet range
        console.log("Import - Sheet range:", sheet['!ref']);

        // Try default parse first
        let rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        console.log("Import - Default parse rows:", rows.length);
        
        // If no rows or first row looks wrong (e.g. merged header), try skipping rows
        if (!rows || rows.length === 0 || Object.keys(rows[0]).some(k => k.startsWith('__EMPTY'))) {
            // Try with header on row 2 (index 1)
            const allRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
            console.log("Import - Raw rows count:", allRows.length);
            
            if (allRows.length < 2) {
                return res.status(400).json({ message: "File không có dữ liệu" });
            }
            
            // Find the actual header row (first row that has meaningful data in multiple columns)
            let headerRowIdx = 0;
            for (let h = 0; h < Math.min(allRows.length, 5); h++) {
                const row = allRows[h];
                const nonEmpty = row.filter(cell => cell && String(cell).trim()).length;
                if (nonEmpty >= 3) {
                    headerRowIdx = h;
                    break;
                }
            }
            
            console.log("Import - Using header row index:", headerRowIdx);
            const headers = allRows[headerRowIdx].map(h => String(h).trim());
            console.log("Import - Headers found:", headers);
            
            rows = [];
            for (let r = headerRowIdx + 1; r < allRows.length; r++) {
                const rowData = allRows[r];
                // Skip empty rows
                if (!rowData || rowData.every(cell => !cell || !String(cell).trim())) continue;
                
                const obj = {};
                headers.forEach((header, idx) => {
                    if (header) {
                        obj[header] = rowData[idx] !== undefined ? rowData[idx] : '';
                    }
                });
                rows.push(obj);
            }
            
            console.log("Import - Parsed rows after header detection:", rows.length);
        }

        if (!rows || rows.length === 0) {
            return res.status(400).json({ message: "File không có dữ liệu sau khi parse" });
        }

        // Debug: log column names from the first row
        const firstRow = rows[0];
        const columns = Object.keys(firstRow);
        console.log("Import - Detected columns:", columns);

        // Flexible column detection helper - uses EXACT match first, then prefix match
        // This avoids "Thông số VN" matching "Nhóm Thông số VN" via includes
        const findColumn = (row, exactPatterns, excludePatterns = []) => {
            const keys = Object.keys(row);
            
            // Pass 1: exact match (case-insensitive)
            for (const p of exactPatterns) {
                for (const key of keys) {
                    if (key.toLowerCase().trim() === p.toLowerCase()) {
                        return row[key];
                    }
                }
            }
            
            // Pass 2: includes match but exclude certain patterns
            for (const p of exactPatterns) {
                for (const key of keys) {
                    const k = key.toLowerCase().trim();
                    if (k.includes(p.toLowerCase())) {
                        // Check if this key should be excluded
                        const excluded = excludePatterns.some(ex => k.includes(ex.toLowerCase()));
                        if (!excluded) {
                            return row[key];
                        }
                    }
                }
            }
            
            return '';
        };

        // Validate: check if we can find group & spec columns
        const testGroupVi = findColumn(firstRow, ['nhóm thông số vn', 'nhóm thông số', 'group_name_vi', 'tên nhóm', 'group name']);
        const testSpecVi = findColumn(firstRow, ['tên thông số vn', 'tên thông số', 'spec_name_vi', 'spec name']);
        const testGroupEn = findColumn(firstRow, ['nhóm thông số en', 'group_name_en', 'group name en']);
        const testSpecEn = findColumn(firstRow, ['tên thông số en', 'spec_name_en', 'spec name en']);

        // Check if we found at least group and spec columns (by checking column names exist)
        const hasGroupCol = columns.some(k => {
            const kl = k.toLowerCase();
            return kl.includes('nhóm') || kl.includes('group_name') || kl.includes('group name');
        });
        const hasSpecCol = columns.some(k => {
            const kl = k.toLowerCase();
            return kl.includes('tên thông số') || kl.includes('spec_name') || kl.includes('spec name');
        });

        if (!hasGroupCol || !hasSpecCol) {
            return res.status(400).json({ 
                message: `File phải có cột nhóm và cột thông số. Các cột tìm thấy: ${columns.join(', ')}`,
                columns 
            });
        }

        // ─── AUTO-TRANSLATE DETECTION ────────────────────────────
        const autoTranslate = req.body?.auto_translate === 'true' || req.query?.auto_translate === 'true';
        
        // Detect if file has only English columns (no Vietnamese columns)
        const hasViGroupCol = columns.some(k => {
            const kl = k.toLowerCase();
            return kl.includes('nhóm thông số vn') || kl.includes('group_name_vi') || kl.includes('nhóm thông số');
        });
        const hasViSpecCol = columns.some(k => {
            const kl = k.toLowerCase();
            return (kl.includes('tên thông số vn') || kl.includes('spec_name_vi') || kl.includes('tên thông số')) && !kl.includes('en');
        });
        const hasEnGroupCol = columns.some(k => {
            const kl = k.toLowerCase();
            return kl.includes('nhóm thông số en') || kl.includes('group_name_en') || kl.includes('group name');
        });
        const hasEnSpecCol = columns.some(k => {
            const kl = k.toLowerCase();
            return kl.includes('tên thông số en') || kl.includes('spec_name_en') || kl.includes('spec name');
        });
        
        const isEnglishOnly = hasEnGroupCol && hasEnSpecCol && !hasViGroupCol && !hasViSpecCol;
        const shouldTranslate = autoTranslate && translate;
        
        console.log("Import - Language detection:", { 
            isEnglishOnly, autoTranslate, shouldTranslate,
            hasViGroupCol, hasViSpecCol, hasEnGroupCol, hasEnSpecCol 
        });

        // ─── PRE-TRANSLATE: Batch translate unique texts ────────
        const translationCache = {}; // Cache: en_text -> vi_text
        
        if (shouldTranslate && (isEnglishOnly || autoTranslate)) {
            console.log("Import - Starting auto-translation for", rows.length, "rows");
            
            // Collect unique texts to translate
            const uniqueGroupNames = new Set();
            const uniqueSpecNames = new Set();
            const uniqueValues = new Set();
            
            for (const row of rows) {
                const groupEn = String(findColumn(row, ['nhóm thông số en', 'nhóm thông so en', 'group_name_en', 'group name en', 'nhóm thông số', 'group name']) || '');
                const specEn = String(findColumn(row, ['tên thông số en', 'tên thông so en', 'spec_name_en', 'spec name en', 'tên thông số', 'spec name'], ['nhóm']) || '');
                const valEn = String(findColumn(row, ['thông số en', 'value_en', 'giá trị en', 'value en', 'thông số', 'giá trị'], ['nhóm', 'tên']) || '');
                
                if (groupEn.trim()) uniqueGroupNames.add(groupEn.trim());
                if (specEn.trim()) uniqueSpecNames.add(specEn.trim());
                if (valEn.trim()) uniqueValues.add(valEn.trim());
            }
            
            const allTexts = [...uniqueGroupNames, ...uniqueSpecNames, ...uniqueValues];
            console.log("Import - Translating", allTexts.length, "unique texts");
            
            if (allTexts.length > 0) {
                try {
                    const translated = await batchTranslate(allTexts, 'en', 'vi');
                    allTexts.forEach((original, idx) => {
                        translationCache[original] = translated[idx];
                    });
                    console.log("Import - Translation cache built with", Object.keys(translationCache).length, "entries");
                } catch (err) {
                    console.error("Import - Translation failed, continuing without translation:", err.message);
                }
            }
        }

        // Cache for group types and item types
        const groupTypeCache = {};
        const itemTypeCache = {};
        const groupCache = {}; // Cache for product-specific groups

        const results = {
            total: rows.length,
            success: 0,
            errors: []
        };

        // ─── PRELOAD ALL EXISTING TYPES FOR MATCHING ────────────
        // Load ALL existing group types and item types into memory
        // so we can match by EN or VI name without per-row DB queries
        const allGroupTypes = await SpecGroupType.findAll();
        const allItemTypes = await SpecItemType.findAll();

        // Build lookup maps (case-insensitive, trimmed)
        const groupTypeByEn = {};
        const groupTypeByVi = {};
        allGroupTypes.forEach(gt => {
            const gtData = gt.toJSON ? gt.toJSON() : gt;
            if (gtData.group_title_en) groupTypeByEn[gtData.group_title_en.trim().toLowerCase()] = gt;
            if (gtData.group_title_vi) groupTypeByVi[gtData.group_title_vi.trim().toLowerCase()] = gt;
        });

        const itemTypeByEn = {};
        const itemTypeByVi = {};
        allItemTypes.forEach(it => {
            const itData = it.toJSON ? it.toJSON() : it;
            if (itData.spec_title_en) itemTypeByEn[itData.spec_title_en.trim().toLowerCase()] = it;
            if (itData.spec_title_vi) itemTypeByVi[itData.spec_title_vi.trim().toLowerCase()] = it;
        });

        console.log("Import - Preloaded", allGroupTypes.length, "group types,", allItemTypes.length, "item types");

        // Get existing max sort_order for groups
        const existingGroups = await SpecGroup.findAll({
            where: { product_id },
            attributes: ['group_id', 'group_type_id', 'sort_order']
        });
        let maxGroupSortOrder = existingGroups.length > 0 
            ? Math.max(...existingGroups.map(g => g.sort_order || 0)) + 1 
            : 0;

        // Build existing group cache
        for (const eg of existingGroups) {
            groupCache[eg.group_type_id] = eg;
        }

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const rowIndex = i + 2; // Excel row (header = 1)

            try {
                // Extract data with flexible column names
                // For VN columns: exclude 'en' to avoid matching "Nhóm Thông số EN" when looking for VN
                let groupNameVi = String(findColumn(row, ['nhóm thông số vn', 'group_name_vi', 'tên nhóm'], ['en']) || '');
                let groupNameEn = String(findColumn(row, ['nhóm thông số en', 'nhóm thông so en', 'group_name_en', 'group name en', 'group name']) || '');
                let specNameVi = String(findColumn(row, ['tên thông số vn', 'spec_name_vi'], ['nhóm', 'en']) || '');
                let specNameEn = String(findColumn(row, ['tên thông số en', 'tên thông so en', 'spec_name_en', 'spec name en', 'spec name'], ['nhóm']) || '');
                let valueVi = String(findColumn(row, ['thông số vn', 'value_vi', 'giá trị vn'], ['nhóm', 'tên', 'en']) || '');
                let valueEn = String(findColumn(row, ['thông số en', 'value_en', 'giá trị en', 'value en'], ['nhóm', 'tên']) || '');

                // If VN columns are still empty, try generic patterns (for files without language suffix)
                if (!groupNameVi && !groupNameEn) {
                    groupNameVi = findColumn(row, ['nhóm thông số', 'group name'], []) || '';
                }
                if (!specNameVi && !specNameEn) {
                    specNameVi = findColumn(row, ['tên thông số', 'spec name'], ['nhóm']) || '';
                }
                if (!valueVi && !valueEn) {
                    valueVi = findColumn(row, ['thông số', 'giá trị', 'value'], ['nhóm', 'tên']) || '';
                }

                // ─── AUTO-TRANSLATE: Fill missing Vietnamese from English ───
                if (shouldTranslate || (isEnglishOnly && Object.keys(translationCache).length > 0)) {
                    if (!groupNameVi.trim() && groupNameEn.trim()) {
                        groupNameVi = translationCache[groupNameEn.trim()] || '';
                    }
                    if (!groupNameEn.trim() && groupNameVi.trim()) {
                        groupNameEn = translationCache[groupNameVi.trim()] || '';
                    }
                    if (!specNameVi.trim() && specNameEn.trim()) {
                        specNameVi = translationCache[specNameEn.trim()] || '';
                    }
                    if (!specNameEn.trim() && specNameVi.trim()) {
                        specNameEn = translationCache[specNameVi.trim()] || '';
                    }
                    if (!valueVi.trim() && valueEn.trim()) {
                        valueVi = translationCache[valueEn.trim()] || '';
                    }
                    if (!valueEn.trim() && valueVi.trim()) {
                        valueEn = translationCache[valueVi.trim()] || '';
                    }
                }

                if (!groupNameVi.trim() && !groupNameEn.trim()) {
                    results.errors.push({ row: rowIndex, message: "Thiếu tên nhóm" });
                    continue;
                }
                if (!specNameVi.trim() && !specNameEn.trim()) {
                    results.errors.push({ row: rowIndex, message: "Thiếu tên thông số" });
                    continue;
                }

                // ─── 1. FIND OR CREATE GroupType ─────────────────────
                // Priority: match by EN name first (since Excel data is often English)
                let groupType;
                const enGroupKey = groupNameEn.trim().toLowerCase();
                const viGroupKey = groupNameVi.trim().toLowerCase();
                
                // Check in-memory cache first
                groupType = (enGroupKey && groupTypeCache[enGroupKey]) 
                         || (viGroupKey && groupTypeCache[viGroupKey])
                         || null;

                if (!groupType) {
                    // Search preloaded maps: EN first, then VI, then cross-match
                    groupType = (enGroupKey && groupTypeByEn[enGroupKey])
                             || (viGroupKey && groupTypeByVi[viGroupKey])
                             || (enGroupKey && groupTypeByVi[enGroupKey])  // EN text in VI field
                             || (viGroupKey && groupTypeByEn[viGroupKey])  // VI text in EN field
                             || null;
                }

                if (!groupType) {
                    // Not found anywhere — create new group type
                    const newViTitle = groupNameVi.trim() || groupNameEn.trim();
                    const newEnTitle = groupNameEn.trim() || null;
                    groupType = await SpecGroupType.create({
                        group_title_vi: newViTitle,
                        group_title_en: newEnTitle
                    });
                    console.log(`Import - Created new GroupType: "${newViTitle}" / "${newEnTitle}"`);
                    // Update preloaded maps
                    if (newEnTitle) groupTypeByEn[newEnTitle.toLowerCase()] = groupType;
                    if (newViTitle) groupTypeByVi[newViTitle.toLowerCase()] = groupType;
                }

                // Cache for this import session
                if (enGroupKey) groupTypeCache[enGroupKey] = groupType;
                if (viGroupKey) groupTypeCache[viGroupKey] = groupType;

                // ─── 2. FIND OR CREATE ItemType ──────────────────────
                let itemType;
                const enItemKey = specNameEn.trim().toLowerCase();
                const viItemKey = specNameVi.trim().toLowerCase();

                // Check in-memory cache first
                itemType = (enItemKey && itemTypeCache[enItemKey])
                        || (viItemKey && itemTypeCache[viItemKey])
                        || null;

                if (!itemType) {
                    // Search preloaded maps: EN first, then VI, then cross-match
                    itemType = (enItemKey && itemTypeByEn[enItemKey])
                            || (viItemKey && itemTypeByVi[viItemKey])
                            || (enItemKey && itemTypeByVi[enItemKey])  // EN text in VI field
                            || (viItemKey && itemTypeByEn[viItemKey])  // VI text in EN field
                            || null;
                }

                if (!itemType) {
                    // Not found anywhere — create new item type
                    const newViTitle = specNameVi.trim() || specNameEn.trim();
                    const newEnTitle = specNameEn.trim() || null;
                    itemType = await SpecItemType.create({
                        spec_title_vi: newViTitle,
                        spec_title_en: newEnTitle
                    });
                    console.log(`Import - Created new ItemType: "${newViTitle}" / "${newEnTitle}"`);
                    // Update preloaded maps
                    if (newEnTitle) itemTypeByEn[newEnTitle.toLowerCase()] = itemType;
                    if (newViTitle) itemTypeByVi[newViTitle.toLowerCase()] = itemType;
                }

                // Cache for this import session
                if (enItemKey) itemTypeCache[enItemKey] = itemType;
                if (viItemKey) itemTypeCache[viItemKey] = itemType;

                // 3. Find or create SpecGroup for this product
                let specGroup;
                if (groupCache[groupType.group_type_id]) {
                    specGroup = groupCache[groupType.group_type_id];
                } else {
                    specGroup = await SpecGroup.findOne({
                        where: { product_id, group_type_id: groupType.group_type_id }
                    });

                    if (!specGroup) {
                        specGroup = await SpecGroup.create({
                            product_id,
                            group_type_id: groupType.group_type_id,
                            sort_order: maxGroupSortOrder++
                        });
                    }
                    groupCache[groupType.group_type_id] = specGroup;
                }

                // 4. Check if spec item already exists (same group + same item type)
                let existingItem = await SpecItem.findOne({
                    where: {
                        group_id: specGroup.group_id,
                        spec_item_type_id: itemType.spec_item_type_id
                    }
                });

                if (existingItem) {
                    // Update existing item
                    await existingItem.update({
                        spec_value_vi: valueVi.toString().trim() || null,
                        spec_value_en: valueEn.toString().trim() || null
                    });
                } else {
                    // Get max sort_order for items in this group
                    const existingItems = await SpecItem.findAll({
                        where: { group_id: specGroup.group_id },
                        attributes: ['sort_order']
                    });
                    const maxItemSortOrder = existingItems.length > 0
                        ? Math.max(...existingItems.map(i => i.sort_order || 0)) + 1
                        : 0;

                    // Create new spec item
                    await SpecItem.create({
                        group_id: specGroup.group_id,
                        spec_item_type_id: itemType.spec_item_type_id,
                        spec_value_vi: valueVi.toString().trim() || null,
                        spec_value_en: valueEn.toString().trim() || null,
                        sort_order: maxItemSortOrder
                    });
                }

                results.success++;
            } catch (rowError) {
                console.error(`Lỗi dòng ${rowIndex}:`, rowError);
                results.errors.push({ row: rowIndex, message: rowError.message });
            }
        }

        res.json({
            message: `Đã import ${results.success}/${results.total} thông số`,
            ...results
        });
    } catch (error) {
        console.error("Lỗi import specs:", error);
        res.status(500).json({ message: "Lỗi server: " + error.message });
    }
});

// ============================================================
// DOWNLOAD TEMPLATE EXCEL
// GET /api/specs/template
// ============================================================
router.get('/template', (req, res) => {
    const templateData = [
        {
            'Nhóm Thông số EN': 'Aircraft',
            'Tên Thông Số EN': 'Takeoff Weight',
            'Thông số EN': 'Approx. 249 g',
            'Nhóm Thông số VN': 'Máy bay',
            'Tên Thông Số VN': 'Trọng lượng cất cánh',
            'Thông số VN': 'Khoảng 249 g',
        },
        {
            'Nhóm Thông số EN': 'Aircraft',
            'Tên Thông Số EN': 'Dimensions',
            'Thông số EN': '138×81×58 mm',
            'Nhóm Thông số VN': 'Máy bay',
            'Tên Thông Số VN': 'Kích thước',
            'Thông số VN': '138×81×58 mm',
        },
        {
            'Nhóm Thông số EN': 'Camera',
            'Tên Thông Số EN': 'Sensor',
            'Thông số EN': '1/1.3" CMOS',
            'Nhóm Thông số VN': 'Camera',
            'Tên Thông Số VN': 'Cảm biến',
            'Thông số VN': '1/1.3" CMOS',
        }
    ];

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    
    // Set column widths
    worksheet['!cols'] = [
        { wch: 20 }, // group_name_vi
        { wch: 20 }, // group_name_en
        { wch: 25 }, // spec_name_vi
        { wch: 25 }, // spec_name_en
        { wch: 25 }, // value_vi
        { wch: 25 }, // value_en
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Specs Template');
    
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=specs_import_template.xlsx');
    res.send(buffer);
});

// ============================================================
// EXPORT SPECS TO EXCEL
// GET /api/specs/export/:product_id
// ============================================================
router.get('/export/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;

        // Get all specs for this product
        const groups = await SpecGroup.findAll({
            where: { product_id },
            include: [{ model: SpecGroupType, as: 'group_type' }],
            order: [['sort_order', 'ASC']]
        });

        const groupIds = groups.map(g => g.group_id);
        
        const items = groupIds.length > 0
            ? await SpecItem.findAll({
                where: { group_id: { [Op.in]: groupIds } },
                include: [{ model: SpecItemType, as: 'item_type' }],
                order: [['sort_order', 'ASC']]
            })
            : [];

        // Build export data
        const exportData = [];
        for (const group of groups) {
            const groupItems = items.filter(i => i.group_id === group.group_id);
            for (const item of groupItems) {
                exportData.push({
                    'Nhóm Thông số EN': group.group_type?.group_title_en || '',
                    'Tên Thông Số EN': item.item_type?.spec_title_en || '',
                    'Thông số EN': item.spec_value_en || '',
                    'Nhóm Thông số VN': group.group_type?.group_title_vi || '',
                    'Tên Thông Số VN': item.item_type?.spec_title_vi || '',
                    'Thông số VN': item.spec_value_vi || '',
                });
            }
        }

        if (exportData.length === 0) {
            return res.status(404).json({ message: "Sản phẩm chưa có thông số kỹ thuật" });
        }

        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        
        worksheet['!cols'] = [
            { wch: 20 },
            { wch: 20 },
            { wch: 25 },
            { wch: 25 },
            { wch: 30 },
            { wch: 30 },
        ];

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Product Specs');
        
        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=product_${product_id}_specs.xlsx`);
        res.send(buffer);
    } catch (error) {
        console.error("Lỗi export specs:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

module.exports = router;
