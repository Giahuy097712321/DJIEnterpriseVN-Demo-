const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');
const { Op } = require('sequelize'); // Import Op để dùng toán tử tìm kiếm

/**
 * API 1: LẤY DANH SÁCH CÁC LĨNH VỰC CHÍNH (dùng cho homepage)
 * GET /api/industries
 */
router.get('/', async (req, res) => {
  try {
    // Lấy các ngành cấp 2 (là các ngành chính hiển thị ở homepage)
    const industries = await Industry.findAll({
      where: { level: 2 },
      order: [['id', 'ASC']]
    });
    // Trả về một mảng trực tiếp để component ở client có thể sử dụng ngay.
    // Điều này cũng sửa lỗi component Industries ở trang chủ không hiển thị được dữ liệu.
    res.json(industries);

  } catch (err) {
    console.error("Lỗi khi lấy danh sách Industries:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 2: LẤY CHI TIẾT Lĩnh Vực (QUAN TRỌNG - BẠN ĐANG THIẾU CÁI NÀY)
 * GET /api/industries/details/:slug
 * Ví dụ: /api/industries/details/public-safety
 */
router.get('/details/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    console.log("🔍 Đang tìm dữ liệu cho slug:", slug);

    // BƯỚC 1: Tìm Lĩnh Vực Cha (Level 2) theo slug
    const rootIndustry = await Industry.findOne({
      where: { slug: slug },
      raw: true
    });

    // Nếu không thấy -> Trả về lỗi 404 để Frontend biết
    if (!rootIndustry) {
      console.log("❌ Không tìm thấy Lĩnh Vực nào với slug:", slug);
      return res.status(404).json({ success: false, message: 'Lĩnh Vực không tồn tại' });
    }

    // BƯỚC 2: Tìm các Nhóm con (Level 3) thuộc ngành này
    const sections = await Industry.findAll({
      where: { parentId: rootIndustry.id },
      raw: true,
      order: [['id', 'ASC']]
    });

    // BƯỚC 3: Tìm tất cả các Ứng dụng con (Level 4) thuộc các nhóm trên
    // Lấy danh sách ID của các section để tìm con của chúng
    const sectionIds = sections.map(sec => sec.id);
    
    const items = await Industry.findAll({
      where: { parentId: sectionIds }, // Tìm tất cả item có cha nằm trong danh sách section
      raw: true,
      order: [['id', 'ASC']]
    });

    // BƯỚC 4: Gom nhóm dữ liệu (Ghép Items vào đúng Section của nó)
    const formattedSections = sections.map(section => {
        // Lọc ra những item con thuộc về section này
        const myItems = items.filter(item => item.parentId === section.id);
        
        return {
            id: section.id,
            title: section.name,
            description: section.description, // Mô tả nhóm (ví dụ: mô tả PCCC)
            items: myItems.map(item => ({
                title: item.name,
                desc: item.description,      // Mô tả item con
                image: item.image || "https://via.placeholder.com/400x300", // Ảnh thumbnail
                path: item.footerLink || "#" // Đường dẫn chi tiết
            }))
        };
    });

    // BƯỚC 5: Trả về kết quả hoàn chỉnh
    res.json({
      success: true,
      data: {
        hero: {
            title: rootIndustry.name,
            subtitle: rootIndustry.description, // Mô tả dài ở đầu trang
            bgImage: rootIndustry.heroImage || "https://via.placeholder.com/1920x600" // Ảnh bìa lớn
        },
        sections: formattedSections
      }
    });

  } catch (err) {
    console.error("❌ Lỗi API Details:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;