// server/routes/productManager.js
const express = require("express");
const router = express.Router();
const ProductCategory = require("../models/ProductCategory");
const ProductItem = require("../models/ProductItem");

// ============================================================
// PHẦN 1: QUẢN LÝ DANH MỤC & SẢN PHẨM (CRUD CƠ BẢN)
// ============================================================

// 1. LẤY TẤT CẢ (GET ALL) - Dùng cho trang danh sách Admin
router.get("/", async (req, res) => {
  try {
    const categories = await ProductCategory.findAll({
      include: [
        {
          model: ProductItem,
          as: "items",
        },
      ],
      order: [
        ["row", "DESC"], // Sắp xếp Category theo hàng (Top trước)
        ["order", "ASC"], // Sắp xếp Category theo thứ tự
        // Sắp xếp các Item bên trong Category:
        [{ model: ProductItem, as: "items" }, "order", "ASC"],
      ],
    });
    res.json({ success: true, data: categories });
  } catch (err) {
    console.error("Lỗi API Product Manager:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. TẠO HOẶC CẬP NHẬT DANH MỤC (UPSERT CATEGORY)
router.post("/category/save", async (req, res) => {
  try {
    const { id, name, description, image, row, order } = req.body;

    if (id) {
      // Update
      await ProductCategory.update(
        { name, description, image, row, order },
        { where: { id } },
      );
      res.json({ success: true, message: "Đã cập nhật danh mục!" });
    } else {
      // Create
      await ProductCategory.create({ name, description, image, row, order });
      res.json({ success: true, message: "Đã tạo danh mục mới!" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. XÓA DANH MỤC (DELETE CATEGORY)
router.delete("/category/:id", async (req, res) => {
  try {
    // Lưu ý: Nếu DB có ràng buộc khóa ngoại, cần xóa item con trước hoặc dùng cascade
    await ProductCategory.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xóa danh mục!" });
  } catch (err) {
    res.status(500).json({
      success: false,
      message:
        "Lỗi: Không thể xóa danh mục (có thể do ràng buộc dữ liệu hoặc lỗi server).",
    });
  }
});

// 4. TẠO HOẶC CẬP NHẬT SẢN PHẨM CON (UPSERT ITEM)
router.post("/item/save", async (req, res) => {
  try {
    const { id, name, link, series, image, categoryId, order } = req.body;

    if (id) {
      // Cập nhật
      await ProductItem.update(
        { name, link, series, image, categoryId, order },
        { where: { id } },
      );
      res.json({ success: true, message: "Đã cập nhật sản phẩm!" });
    } else {
      // Tạo mới
      await ProductItem.create({
        name,
        link,
        series,
        image,
        categoryId,
        order,
      });
      res.json({ success: true, message: "Đã thêm sản phẩm mới!" });
    }
  } catch (err) {
    console.error("Lỗi lưu sản phẩm:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. XÓA SẢN PHẨM CON (DELETE ITEM)
router.delete("/item/:id", async (req, res) => {
  try {
    await ProductItem.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xóa sản phẩm!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// PHẦN 2: PAGE BUILDER API (MỚI THÊM)
// ============================================================

// 6. LẤY LAYOUT CỦA SẢN PHẨM (GET)
// Frontend gọi: GET /api/product-manager/layout/123
router.get("/layout/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Tìm sản phẩm theo ID, chỉ lấy cột layout_data để tối ưu
    const item = await ProductItem.findByPk(id, {
      attributes: ["layout_data"],
    });

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Sản phẩm không tồn tại" });
    }

    // Trả về dữ liệu JSON (nếu null thì trả về mảng rỗng [])
    res.json({
      success: true,
      data: item.layout_data || [],
    });
  } catch (err) {
    console.error("Lỗi lấy layout:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. LƯU LAYOUT CỦA SẢN PHẨM (POST)
// Frontend gọi: POST /api/product-manager/layout/123
// Body: { layout_data: [ {type: 'HERO', data: ...}, ... ] }
router.post("/layout/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { layout_data } = req.body;

    // Cập nhật cột layout_data vào Database
    const result = await ProductItem.update(
      { layout_data: layout_data },
      { where: { id: id } },
    );

    if (result[0] === 0) {
      // Trường hợp ID không tồn tại hoặc dữ liệu không thay đổi
      // Nhưng thường update sequelize trả về số row bị ảnh hưởng
      // Ta cứ báo thành công nếu không lỗi
    }

    res.json({ success: true, message: "Đã lưu thiết kế trang thành công!" });
  } catch (err) {
    console.error("Lỗi lưu layout:", err);
    res
      .status(500)
      .json({ success: false, message: "Lỗi khi lưu dữ liệu xuống server." });
  }
});

module.exports = router;
