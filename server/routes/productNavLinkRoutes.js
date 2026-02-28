// server/routes/productNavLinkRoutes.js
const express = require('express');
const router = express.Router();
const ProductNavLink = require('../models/ProductNavLink');
const ProductItem = require('../models/ProductItem');
const ComparisonGroup = require('../models/ComparisonGroup');

// ============================================================
// GET /api/product-nav-links/:productId
// Lấy tất cả nav links của 1 sản phẩm
// ============================================================
router.get('/:productId', async (req, res) => {
    try {
        const { productId } = req.params;

        const links = await ProductNavLink.findAll({
            where: { product_id: parseInt(productId) },
            order: [['sort_order', 'ASC'], ['id', 'ASC']],
            include: [
                {
                    model: ProductItem,
                    as: 'target_product',
                    attributes: ['id', 'name', 'image'],
                    required: false,
                },
                {
                    model: ComparisonGroup,
                    as: 'comparison_group',
                    attributes: ['id', 'name'],
                    required: false,
                },
            ],
        });

        res.json(links);
    } catch (error) {
        console.error('Lỗi lấy nav links:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// POST /api/product-nav-links/:productId
// Thêm nav link mới cho sản phẩm
// ============================================================
router.post('/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const { link_type, target_product_id, comparison_group_id, label_vi, label_en, url, sort_order, button_style, open_new_tab } = req.body;

        // Nếu link_type = product, lấy tên sản phẩm đích nếu chưa có label
        let finalLabelVi = label_vi;
        let finalLabelEn = label_en;
        if (link_type === 'product' && target_product_id) {
            const targetProduct = await ProductItem.findByPk(target_product_id);
            if (targetProduct) {
                if (!finalLabelVi) finalLabelVi = targetProduct.name;
                if (!finalLabelEn) finalLabelEn = targetProduct.name;
            }
        }

        // Tính sort_order tự động nếu không có
        let finalSortOrder = sort_order;
        if (finalSortOrder === undefined || finalSortOrder === null) {
            const maxOrder = await ProductNavLink.max('sort_order', {
                where: { product_id: parseInt(productId) }
            });
            finalSortOrder = (maxOrder || 0) + 1;
        }

        const navLink = await ProductNavLink.create({
            product_id: parseInt(productId),
            link_type: link_type || 'custom',
            target_product_id: link_type === 'product' ? target_product_id : null,
            comparison_group_id: link_type === 'comparison' ? comparison_group_id : null,
            label_vi: finalLabelVi,
            label_en: finalLabelEn,
            url: link_type === 'custom' ? url : null,
            sort_order: finalSortOrder,
            button_style: button_style || 'link',
            open_new_tab: open_new_tab || false,
        });

        // Reload with association
        const created = await ProductNavLink.findByPk(navLink.id, {
            include: [{
                model: ProductItem,
                as: 'target_product',
                attributes: ['id', 'name', 'image'],
                required: false,
            }],
        });

        res.status(201).json(created);
    } catch (error) {
        console.error('Lỗi tạo nav link:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// PUT /api/product-nav-links/item/:id
// Cập nhật 1 nav link
// ============================================================
router.put('/item/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { link_type, target_product_id, comparison_group_id, label_vi, label_en, url, sort_order, button_style, open_new_tab } = req.body;

        const navLink = await ProductNavLink.findByPk(id);
        if (!navLink) {
            return res.status(404).json({ message: 'Không tìm thấy nav link' });
        }

        await navLink.update({
            link_type: link_type !== undefined ? link_type : navLink.link_type,
            target_product_id: link_type === 'product' ? target_product_id : null,
            comparison_group_id: link_type === 'comparison' ? comparison_group_id : null,
            label_vi: label_vi !== undefined ? label_vi : navLink.label_vi,
            label_en: label_en !== undefined ? label_en : navLink.label_en,
            url: link_type === 'custom' ? (url !== undefined ? url : navLink.url) : null,
            sort_order: sort_order !== undefined ? sort_order : navLink.sort_order,
            button_style: button_style !== undefined ? button_style : navLink.button_style,
            open_new_tab: open_new_tab !== undefined ? open_new_tab : navLink.open_new_tab,
        });

        const updated = await ProductNavLink.findByPk(id, {
            include: [{
                model: ProductItem,
                as: 'target_product',
                attributes: ['id', 'name', 'image'],
                required: false,
            }],
        });

        res.json(updated);
    } catch (error) {
        console.error('Lỗi cập nhật nav link:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// DELETE /api/product-nav-links/item/:id
// Xóa 1 nav link
// ============================================================
router.delete('/item/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const navLink = await ProductNavLink.findByPk(id);
        if (!navLink) {
            return res.status(404).json({ message: 'Không tìm thấy nav link' });
        }

        await navLink.destroy();
        res.json({ message: 'Đã xóa nav link' });
    } catch (error) {
        console.error('Lỗi xóa nav link:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// PUT /api/product-nav-links/:productId/reorder
// Cập nhật thứ tự hàng loạt
// ============================================================
router.put('/:productId/reorder', async (req, res) => {
    try {
        const { links } = req.body;

        if (!Array.isArray(links)) {
            return res.status(400).json({ message: 'links phải là mảng' });
        }

        for (const item of links) {
            await ProductNavLink.update(
                { sort_order: item.sort_order },
                { where: { id: item.id } }
            );
        }

        res.json({ message: 'Đã cập nhật thứ tự' });
    } catch (error) {
        console.error('Lỗi reorder nav links:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// ============================================================
// PUT /api/product-nav-links/:productId/batch
// Lưu toàn bộ nav links (xóa cũ, tạo mới)
// ============================================================
router.put('/:productId/batch', async (req, res) => {
    try {
        const { productId } = req.params;
        const { links } = req.body;

        if (!Array.isArray(links)) {
            return res.status(400).json({ message: 'links phải là mảng' });
        }

        // Xóa tất cả links cũ
        await ProductNavLink.destroy({ where: { product_id: parseInt(productId) } });

        // Tạo links mới
        const created = [];
        for (let i = 0; i < links.length; i++) {
            const link = links[i];
            const navLink = await ProductNavLink.create({
                product_id: parseInt(productId),
                link_type: link.link_type || 'custom',
                target_product_id: link.link_type === 'product' ? link.target_product_id : null,
                label_vi: link.label_vi,
                label_en: link.label_en,
                url: link.link_type === 'custom' ? link.url : null,
                sort_order: i,
                button_style: link.button_style || 'link',
                open_new_tab: link.open_new_tab || false,
            });
            created.push(navLink);
        }

        res.json(created);
    } catch (error) {
        console.error('Lỗi batch save nav links:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

module.exports = router;
