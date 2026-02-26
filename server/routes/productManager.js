const express = require("express");
const router = express.Router();
const { ProductItem, ProductCategory, SpecGroup, SpecItem } = require("../models");

// =========================================================
// 0. API QUẢN LÝ DANH MỤC & SẢN PHẨM (CRUD)
// =========================================================

// GET /api/product-manager - Lấy toàn bộ danh sách (Category + Items)
router.get("/", async (req, res) => {
  try {
    const includeComparisonOnly = req.query.includeComparisonOnly === 'true';
    const itemWhere = includeComparisonOnly ? {} : { comparison_only: false };
    const data = await ProductCategory.findAll({
      include: [
        {
          model: ProductItem,
          as: "items",
          where: itemWhere,
          required: false,
          order: [["order", "ASC"]],
        },
      ],
      order: [["order", "ASC"]],
    });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/product-manager/category/save - Thêm/Sửa Danh mục
router.post("/category/save", async (req, res) => {
  try {
    // [ĐÃ SỬA]: Thêm description và image vào đây
    const { id, name, description, image, row, order } = req.body; 
    
    if (id) {
      // [ĐÃ SỬA]: Cập nhật cả description và image
      await ProductCategory.update(
        { name, description, image, row, order }, 
        { where: { id } }
      );
    } else {
      // [ĐÃ SỬA]: Thêm mới cả description và image
      await ProductCategory.create({ name, description, image, row, order });
    }
    res.json({ success: true, message: "Lưu danh mục thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/product-manager/category/:id - Xóa Danh mục
router.delete("/category/:id", async (req, res) => {
  try {
    const { id } = req.params;
    // Xóa sản phẩm con trước khi xóa danh mục
    await ProductItem.destroy({ where: { categoryId: id } });
    await ProductCategory.destroy({ where: { id } });
    res.json({ success: true, message: "Xóa danh mục thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/product-manager/item/save - Thêm/Sửa Sản phẩm
router.post("/item/save", async (req, res) => {
  try {
    const { id, name, link, series, image, order, categoryId, comparison_only, show_compare_button } = req.body;
    if (id) {
      await ProductItem.update(
        { 
          name, 
          link, 
          series, 
          image, 
          order, 
          categoryId, 
          comparison_only: comparison_only || false,
          show_compare_button: show_compare_button !== undefined ? show_compare_button : true 
        },
        { where: { id } }
      );
    } else {
      await ProductItem.create({
        name,
        link,
        series,
        image,
        order,
        categoryId,
        comparison_only: comparison_only || false,
        show_compare_button: show_compare_button !== undefined ? show_compare_button : true,
      });
    }
    res.json({ success: true, message: "Lưu sản phẩm thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/product-manager/item/:id - Xóa Sản phẩm
router.delete("/item/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await ProductItem.destroy({ where: { id } });
    res.json({ success: true, message: "Xóa sản phẩm thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// =========================================================
// 1. Lấy layout chi tiết (GET)
router.get("/layout/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || id === "undefined")
      return res.status(400).json({ success: false });

    const item = await ProductItem.findByPk(id, {
      attributes: ["layout_data", "comparison_only"],
    });

    // Sản phẩm chỉ dùng để so sánh không có trang chi tiết
    if (item?.comparison_only) {
      return res.json({ success: false, comparison_only: true, data: [] });
    }

    res.json({ success: true, data: item?.layout_data || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Lưu layout thiết kế (POST)
router.post("/layout/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { layout_data } = req.body; // Mảng các khối thiết kế
    await ProductItem.update({ layout_data }, { where: { id } });
    res.json({ success: true, message: "Đã lưu thiết kế thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// =========================================================
// 3. Nhân bản sản phẩm + toàn bộ thông số kỹ thuật (POST)
//    POST /api/product-manager/item/duplicate
//    Body: { sourceId, name, categoryId }
// =========================================================
router.post("/item/duplicate", async (req, res) => {
  try {
    const { sourceId, name, categoryId } = req.body;
    if (!sourceId) return res.status(400).json({ success: false, message: "sourceId là bắt buộc" });

    // 1. Lấy sản phẩm gốc
    const source = await ProductItem.findByPk(sourceId);
    if (!source) return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm gốc" });

    // 2. Tạo sản phẩm mới
    const newItem = await ProductItem.create({
      name: name || `Copy of ${source.name}`,
      link: source.link,
      series: source.series,
      image: source.image,
      order: source.order,
      categoryId: categoryId || source.categoryId,
    });

    // 3. Lấy toàn bộ nhóm thông số của sản phẩm gốc
    const sourceGroups = await SpecGroup.findAll({ where: { product_id: sourceId } });

    for (const group of sourceGroups) {
      // 4. Tạo nhóm mới cho sản phẩm mới
      const newGroup = await SpecGroup.create({
        product_id: newItem.id,
        group_type_id: group.group_type_id,
        sort_order: group.sort_order,
      });

      // 5. Lấy và copy toàn bộ thông số trong nhóm
      const sourceItems = await SpecItem.findAll({ where: { group_id: group.group_id } });
      for (const item of sourceItems) {
        await SpecItem.create({
          group_id: newGroup.group_id,
          spec_item_type_id: item.spec_item_type_id,
          spec_value_vi: item.spec_value_vi,
          spec_value_en: item.spec_value_en,
          sort_order: item.sort_order,
        });
      }
    }

    res.json({ success: true, message: "Nhân bản sản phẩm thành công!", newId: newItem.id });
  } catch (err) {
    console.error("Lỗi nhân bản sản phẩm:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;