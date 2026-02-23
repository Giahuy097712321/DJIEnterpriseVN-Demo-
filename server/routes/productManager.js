const express = require("express");
const router = express.Router();
const { ProductItem, ProductCategory } = require("../models");

// =========================================================
// 0. API QUẢN LÝ DANH MỤC & SẢN PHẨM (CRUD)
// =========================================================

// GET /api/product-manager - Lấy toàn bộ danh sách (Category + Items)
router.get("/", async (req, res) => {
  try {
    const data = await ProductCategory.findAll({
      include: [
        {
          model: ProductItem,
          as: "items",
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
    const { id, name, link, series, image, order, categoryId } = req.body;
    if (id) {
      await ProductItem.update(
        { name, link, series, image, order, categoryId },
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
      attributes: ["layout_data"],
    });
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

module.exports = router;