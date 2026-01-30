const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');
const { Op } = require('sequelize');

/**
 * API 1: LẤY MENU & DANH SÁCH (Dùng cho cả Navbar và Homepage)
 * GET /api/industries
 * Logic: Lấy toàn bộ và xếp thành cây cha-con để Menu hiển thị được
 */
router.get('/', async (req, res) => {
  try {
    // 1. Lấy tất cả bản ghi
    const industries = await Industry.findAll({
      raw: true,
      order: [['id', 'ASC']]
    });

    if (!industries || industries.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // 2. Hàm đệ quy xây dựng cây (Tree)
    const buildTree = (items, parentId = null) => {
      return items
        .filter(item => item.parentId === parentId)
        .map(item => ({
          ...item,
          children: buildTree(items, item.id)
        }));
    };

    // 3. Xây dựng cây từ Root
    const treeData = buildTree(industries, null);
    
    // Tìm node gốc (Level 1 - Thường là "Ngành nghề")
    const rootNode = treeData.find(node => node.level === 1);
    
    // 4. Format dữ liệu chuẩn cho Frontend React (Navigation.js)
    // Cấu trúc: Level 2 -> Level 3 -> Level 4
    const formattedData = rootNode ? rootNode.children.map(level2 => ({
      id: level2.id,
      name: level2.name,
      image: level2.image, // Thêm ảnh để Homepage dùng
      description: level2.description, // Thêm mô tả để Homepage dùng
      slug: level2.slug, // Slug để tạo link
      footerLink: {
        label: level2.footerLabel,
        path: level2.footerLink || `/industries/${level2.slug}`
      },
      // Content dành cho Mega Menu
      content: (level2.children || []).map(level3 => ({
        title: level3.name,
        items: (level3.children || []).map(level4 => ({
          label: level4.name,
          path: level4.footerLink || level4.slug // Link con
        }))
      }))
    })) : [];

    // Trả về formattedData (Mảng các ngành cấp 2 nhưng có chứa children bên trong)
    res.json({ success: true, data: formattedData });

  } catch (err) {
    console.error("Lỗi lấy danh sách Industries:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 2: LẤY CHI TIẾT LĨNH VỰC (Dùng cho trang chi tiết)
 * GET /api/industries/details/:slug
 */
router.get('/details/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    // BƯỚC 1: Tìm Lĩnh Vực Cha (Level 2) theo slug
    const rootIndustry = await Industry.findOne({
      where: { slug: slug },
      raw: true
    });

    if (!rootIndustry) {
      return res.status(404).json({ success: false, message: 'Lĩnh Vực không tồn tại' });
    }

    // BƯỚC 2: Tìm các Nhóm con (Level 3)
    const sections = await Industry.findAll({
      where: { parentId: rootIndustry.id },
      raw: true,
      order: [['id', 'ASC']]
    });

    // BƯỚC 3: Tìm các Item con (Level 4)
    const sectionIds = sections.map(sec => sec.id);
    const items = await Industry.findAll({
      where: { parentId: sectionIds },
      raw: true,
      order: [['id', 'ASC']]
    });

    // BƯỚC 4: Gom nhóm dữ liệu
    const formattedSections = sections.map(section => {
        const myItems = items.filter(item => item.parentId === section.id);
        return {
            id: section.id,
            title: section.name,
            description: section.description,
            layout: myItems.length > 2 ? 'grid-3' : 'grid-2', // Tự động chọn layout
            items: myItems.map(item => ({
                title: item.name,
                desc: item.description,
                image: item.image || "https://via.placeholder.com/400x300",
                path: item.footerLink || "#"
            }))
        };
    });

    // BƯỚC 5: Trả về kết quả
    res.json({
      success: true,
      data: {
        hero: {
            title: rootIndustry.name,
            subtitle: rootIndustry.description,
            bgImage: rootIndustry.heroImage || "https://via.placeholder.com/1920x600"
        },
        sections: formattedSections
      }
    });

  } catch (err) {
    console.error("Lỗi API Details:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 3: TẠO MỚI LĨNH VỰC (Dùng cho trang addIndustries.jsx)
 * POST /api/industries/create
 */
router.post('/create', async (req, res) => {
  try {
    const { name, slug, parentId, description, image, heroImage, footerLabel, footerLink } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Thiếu tên lĩnh vực (name)' });
    }

    // Tự động tính toán Level: Nếu có cha -> Level cha + 1, không có -> Level 1
    let newLevel = 1;
    if (parentId) {
      const parent = await Industry.findByPk(parentId);
      if (parent) {
        newLevel = parent.level + 1;
      }
    }

    const newIndustry = await Industry.create({
      name,
      slug: slug || null,
      parentId: parentId || null,
      level: newLevel,
      description: description || null,
      image: image || null,         // Ảnh thumbnail
      heroImage: heroImage || null, // Ảnh bìa lớn
      footerLabel: footerLabel || null,
      footerLink: footerLink || null
    });

    res.status(201).json({
      success: true,
      message: 'Tạo thành công',
      data: newIndustry
    });

  } catch (err) {
    console.error("Lỗi tạo mới:", err);
    res.status(500).json({ success: false, message: 'Lỗi server', error: err.message });
  }
});

module.exports = router;