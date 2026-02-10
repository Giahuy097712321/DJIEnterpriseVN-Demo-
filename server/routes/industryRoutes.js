const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');
const { Op } = require('sequelize');

/**
 * API 1: LẤY MENU & DANH SÁCH (ĐÃ SỬA: Bổ sung SLUG cho mọi cấp)
 * GET /api/industries
 */
router.get('/', async (req, res) => {
  try {
    // 1. Lấy tất cả bản ghi từ DB, sắp xếp theo ID
    const industries = await Industry.findAll({
      raw: true,
      order: [['id', 'ASC']]
    });

    if (!industries || industries.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // 2. Hàm đệ quy xây dựng cây (Tree)
    // Gom nhóm các con (parentId) vào cha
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
    
    // Tìm node gốc (Level 1 - ID 1: Ngành nghề)
    const rootNode = treeData.find(node => node.level === 1);
    
    // Nếu tìm thấy root thì lấy con của nó, nếu không thì lấy toàn bộ cây (fallback)
    const sourceData = rootNode ? rootNode.children : treeData;

    // 4. Format dữ liệu chuẩn cho Frontend (QUAN TRỌNG NHẤT)
    const formattedData = sourceData.map(level2 => ({
      id: level2.id,             
      name: level2.name,
      slug: level2.slug, // [QUAN TRỌNG]: Đảm bảo có Slug cấp 2
      image: level2.image,
      description: level2.description,
      footerLink: {
        label: level2.footerLabel,
        path: level2.footerLink || `/industries/${level2.slug}`
      },
      
      // Cấp 3 (Nhóm con): Đổi tên 'children' thành 'content'
      content: (level2.children || []).map(level3 => ({
        id: level3.id,       
        title: level3.name,   
        name: level3.name,
        slug: level3.slug, // [ĐÃ SỬA]: Thêm Slug cấp 3 (Trước đây bị thiếu)
        
        // Cấp 4 (Ứng dụng): Đổi tên 'children' thành 'items'
        items: (level3.children || []).map(level4 => ({
          id: level4.id,      
          label: level4.name,   
          name: level4.name,
          slug: level4.slug, // [ĐÃ SỬA]: Thêm Slug cấp 4 (Trước đây bị thiếu)
          path: level4.footerLink || level4.slug
        }))
      })),

      // [QUAN TRỌNG]: Giữ lại cấu trúc children gốc để Admin hiển thị đệ quy
      children: level2.children 
    }));

    // Trả về dữ liệu đã format kỹ càng
    res.json({ success: true, data: formattedData });

  } catch (err) {
    console.error("Lỗi lấy danh sách Industries:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 2: LẤY CHI TIẾT LĨNH VỰC
 * GET /api/industries/details/:slug
 */
router.get('/details/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const rootIndustry = await Industry.findOne({
      where: { slug: slug },
      raw: true
    });

    if (!rootIndustry) {
      return res.status(404).json({ success: false, message: 'Lĩnh Vực không tồn tại' });
    }

    const sections = await Industry.findAll({
      where: { parentId: rootIndustry.id },
      raw: true,
      order: [['id', 'ASC']]
    });

    const sectionIds = sections.map(sec => sec.id);
    const items = await Industry.findAll({
      where: { parentId: sectionIds },
      raw: true,
      order: [['id', 'ASC']]
    });

    const formattedSections = sections.map(section => {
        const myItems = items.filter(item => item.parentId === section.id);
        return {
            id: section.id,
            title: section.name,
            description: section.description,
            layout: myItems.length > 2 ? 'grid-3' : 'grid-2',
            items: myItems.map(item => ({
                id: item.id,
                title: item.name,
                desc: item.description,
                image: item.image || "https://via.placeholder.com/400x300",
                path: item.footerLink || "#"
            }))
        };
    });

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
 * API 3: TẠO MỚI LĨNH VỰC
 * POST /api/industries/create
 */
router.post('/create', async (req, res) => {
  try {
    const { name, slug, parentId, description, image, heroImage, footerLabel, footerLink } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Thiếu tên lĩnh vực (name)' });
    }

    // Logic tính Level tự động
    let newLevel = 1;
    let actualParentId = parentId;

    // Nếu không chọn cha -> Mặc định gán vào ID 1 (Ngành nghề)
    if (!actualParentId || actualParentId === "") {
        actualParentId = 1; 
    }

    if (actualParentId) {
      const parent = await Industry.findByPk(actualParentId);
      if (parent) {
        newLevel = parent.level + 1;
      }
    }

    const newIndustry = await Industry.create({
      name,
      slug: slug || null,
      parentId: actualParentId,
      level: newLevel,
      description: description || null,
      image: image || null,
      heroImage: heroImage || null,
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

/**
 * API 4: LẤY CHI TIẾT 1 LĨNH VỰC (ADMIN - Theo ID)
 * GET /api/industries/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lĩnh vực'
      });
    }

    res.json({ success: true, data: industry });

  } catch (err) {
    console.error("Lỗi lấy chi tiết:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 5: CẬP NHẬT LĨNH VỰC
 * PUT /api/industries/update/:id
 */
router.put('/update/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lĩnh vực'
      });
    }

    const {
      name,
      slug,
      parentId,
      description,
      image,
      heroImage,
      footerLabel,
      footerLink
    } = req.body;

    // Tính lại level nếu đổi parent
    let newLevel = industry.level;
    if (parentId && parentId !== industry.parentId) {
      const parent = await Industry.findByPk(parentId);
      newLevel = parent ? parent.level + 1 : 1;
    }

    await industry.update({
      name,
      slug,
      parentId: parentId || industry.parentId,
      level: newLevel,
      description,
      image,
      heroImage,
      footerLabel,
      footerLink
    });

    res.json({
      success: true,
      message: 'Cập nhật thành công',
      data: industry
    });

  } catch (err) {
    console.error("Lỗi update:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 6: XOÁ LĨNH VỰC
 * DELETE /api/industries/delete/:id
 */
router.delete('/delete/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);

    if (!industry) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lĩnh vực'
      });
    }

    // Check còn con không
    const childrenCount = await Industry.count({
      where: { parentId: industry.id }
    });

    if (childrenCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xoá vì còn danh mục con'
      });
    }

    await industry.destroy();

    res.json({
      success: true,
      message: 'Xoá thành công'
    });

  } catch (err) {
    console.error("Lỗi xoá:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * API 7: LẤY DANH SÁCH PHẲNG (ADMIN)
 * GET /api/industries/admin/list
 */
router.get('/admin/list', async (req, res) => {
  try {
    const list = await Industry.findAll({
      attributes: ['id', 'name', 'level', 'parentId'],
      order: [['level', 'ASC'], ['id', 'ASC']]
    });

    res.json({ success: true, data: list });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;