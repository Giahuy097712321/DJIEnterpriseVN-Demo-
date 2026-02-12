// server/routes/productManager.js
const express = require("express");
const router = express.Router();
const ProductCategory = require("../models/ProductCategory");
const ProductItem = require("../models/ProductItem");

// 1. LẤY TẤT CẢ (GET ALL)
router.get("/", async (req, res) => {
  try {
    const categories = await ProductCategory.findAll({
      include: [{ model: ProductItem, as: "items" }],
      order: [
        ["row", "DESC"],
        ["order", "ASC"],
        [{ model: ProductItem, as: "items" }, "order", "ASC"],
      ],
    });
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. LƯU DANH MỤC (UPSERT)
router.post("/category/save", async (req, res) => {
  try {
    const { id, name, description, image, row, order } = req.body;
    if (id) {
      await ProductCategory.update(
        { name, description, image, row, order },
        { where: { id } },
      );
    } else {
      await ProductCategory.create({ name, description, image, row, order });
    }
    res.json({ success: true, message: "Thao tác thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. XÓA DANH MỤC
router.delete("/category/:id", async (req, res) => {
  try {
    await ProductCategory.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xóa danh mục!" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Lỗi xóa danh mục" });
  }
});

// 4. LƯU SẢN PHẨM
router.post("/item/save", async (req, res) => {
  try {
    const { id, name, link, series, image, categoryId, order } = req.body;
    if (id) {
      await ProductItem.update(
        { name, link, series, image, categoryId, order },
        { where: { id } },
      );
    } else {
      await ProductItem.create({
        name,
        link,
        series,
        image,
        categoryId,
        order,
      });
    }
    res.json({ success: true, message: "Thao tác thành công!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. XÓA SẢN PHẨM
router.delete("/item/:id", async (req, res) => {
  try {
    await ProductItem.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xóa sản phẩm!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- [MỚI] 6. LẤY LAYOUT (GET) ---
router.get("/layout/:id", async (req, res) => {
  try {
    const item = await ProductItem.findByPk(req.params.id, {
      attributes: ["layout_data"],
    });
    res.json({ success: true, data: item?.layout_data || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- [MỚI] 7. LƯU LAYOUT (POST) ---
router.post("/layout/:id", async (req, res) => {
  try {
    await ProductItem.update(
      { layout_data: req.body.layout_data },
      { where: { id: req.params.id } },
    );
    res.json({ success: true, message: "Đã lưu thiết kế!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
