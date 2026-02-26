const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');
const { Op } = require('sequelize');

// API 1: LẤY MENU & DANH SÁCH
router.get('/', async (req, res) => {
  try {
    const industries = await Industry.findAll({ raw: true, order: [['id', 'ASC']] });
    if (!industries || industries.length === 0) return res.json({ success: true, data: [] });

    const buildTree = (items, parentId = null) => {
      return items.filter(item => item.parentId === parentId).map(item => ({
        ...item,
        children: buildTree(items, item.id)
      }));
    };

    const treeData = buildTree(industries, null);
    const rootNode = treeData.find(node => node.level === 1);
    const sourceData = rootNode ? rootNode.children : treeData;

    const formattedData = sourceData.map(level2 => ({
      id: level2.id,             
      name: level2.name,
      slug: level2.slug, 
      image: level2.image,
      description: level2.description,
      footerLink: { label: level2.footerLabel, path: level2.footerLink || `/industries/${level2.slug}` },
      content: (level2.children || []).map(level3 => ({
        id: level3.id,       
        title: level3.name,   
        name: level3.name,
        slug: level3.slug, 
        items: (level3.children || []).map(level4 => ({
          id: level4.id,      
          label: level4.name,   
          name: level4.name,
          slug: level4.slug, 
          path: level4.footerLink || level4.slug
        }))
      })),
      children: level2.children 
    }));

    res.json({ success: true, data: formattedData });
  } catch (err) {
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
    const rootIndustry = await Industry.findOne({ where: { slug: slug }, raw: true });

    if (!rootIndustry) return res.status(404).json({ success: false, message: 'Lĩnh Vực không tồn tại' });

    // --- Lấy dữ liệu section phụ ---
    const sections = await Industry.findAll({ where: { parentId: rootIndustry.id }, raw: true, order: [['id', 'ASC']] });
    const sectionIds = sections.map(sec => sec.id);
    let items = sectionIds.length > 0 ? await Industry.findAll({ where: { parentId: sectionIds }, raw: true, order: [['id', 'ASC']] }) : [];

    if (sections.length === 0) {
        items = await Industry.findAll({ where: { parentId: rootIndustry.id }, raw: true, order: [['id', 'ASC']] });
        if (items.length > 0) {
            sections.push({ id: 'default', name: 'Các ứng dụng nổi bật', description: '' });
            items = items.map(item => ({...item, parentId: 'default'}));
        }
    }

    const formattedSections = sections.map(section => {
        const myItems = items.filter(item => item.parentId === section.id);
        return {
            id: section.id, title: section.name, description: section.description,
            layout: myItems.length > 2 ? 'grid-3' : 'grid-2',
            items: myItems.map(item => {
                let childContent = {};
                if (item.content) {
                    try { 
                        let temp = item.content;
                        if (typeof temp === 'string') temp = JSON.parse(temp);
                        if (typeof temp === 'string') temp = JSON.parse(temp); // Chống double-stringify
                        childContent = temp || {}; 
                    } catch (e) {}
                }
                return {
                    id: item.id, title: item.name, slug: item.slug, 
                    desc: childContent.hero?.subtitle || item.description || '',
                    image: childContent.hero?.image || item.image || item.heroImage || "https://via.placeholder.com/400x300",
                    path: item.footerLink || "#"
                }
            })
        };
    }).filter(section => section.items && section.items.length > 0);

    // --- [QUAN TRỌNG] BẺ KHÓA DỮ LIỆU CONTENT (Chống lỗi Double-Stringify) ---
    let parsedContent = {};
    if (rootIndustry.content) {
      try {
        let temp = rootIndustry.content;
        // Parse lần 1
        if (typeof temp === 'string') temp = JSON.parse(temp);
        // Parse lần 2 (Đề phòng database lưu dạng chuỗi bọc chuỗi)
        if (typeof temp === 'string') temp = JSON.parse(temp); 
        
        parsedContent = temp || {};
      } catch (e) {
        console.error("Lỗi bẻ khóa content:", e);
      }
    }

    const responseData = {
        ...rootIndustry,
        painpoints: parsedContent.painpoints || [],
        painpoints_en: parsedContent.painpoints_en || [],
        advantages: parsedContent.advantages || [],
        advantages_en: parsedContent.advantages_en || [],
        solutions: parsedContent.solutions || [],
        hero: parsedContent.hero || {
            title: rootIndustry.name, subtitle: rootIndustry.description, bgImage: rootIndustry.heroImage
        },
        sections: formattedSections 
    };

    res.json({ success: true, data: responseData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// API 3: TẠO MỚI LĨNH VỰC
router.post('/create', async (req, res) => {
  try {
    const { name, slug, parentId, description, image, heroImage, footerLabel, footerLink } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Thiếu tên' });

    let newLevel = 1;
    let actualParentId = parentId || 1; 

    if (actualParentId) {
      const parent = await Industry.findByPk(actualParentId);
      if (parent) newLevel = parent.level + 1;
    }

    const newIndustry = await Industry.create({
      name, slug: slug || null, parentId: actualParentId, level: newLevel,
      description: description || null, image: image || null, heroImage: heroImage || null,
      footerLabel: footerLabel || null, footerLink: footerLink || null, content: {} 
    });

    res.status(201).json({ success: true, message: 'Tạo thành công', data: newIndustry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// API 4: LẤY CHI TIẾT 1 LĨNH VỰC
router.get('/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);
    if (!industry) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
    res.json({ success: true, data: industry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// API 5: CẬP NHẬT LĨNH VỰC
router.put('/update/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);
    if (!industry) return res.status(404).json({ success: false, message: 'Không tìm thấy' });

    const {
      name, slug, parentId, description, image, heroImage, footerLabel, footerLink,
      painpoints, painpoints_en, advantages, advantages_en, solutions, hero 
    } = req.body;

    let newLevel = industry.level;
    if (parentId && parentId !== industry.parentId) {
      const parent = await Industry.findByPk(parentId);
      newLevel = parent ? parent.level + 1 : 1;
    }

    const contentData = {
      painpoints: painpoints || [],
      painpoints_en: painpoints_en || [],
      advantages: advantages || [],
      advantages_en: advantages_en || [],
      solutions: solutions || [], 
      hero: hero || {}
    };

    await industry.update({
      name, slug, parentId: parentId || industry.parentId, level: newLevel,
      description, image, heroImage, footerLabel, footerLink, content: contentData 
    });

    res.json({ success: true, message: 'Cập nhật thành công', data: industry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// API 6: XOÁ LĨNH VỰC
router.delete('/delete/:id', async (req, res) => {
  try {
    const industry = await Industry.findByPk(req.params.id);
    if (!industry) return res.status(404).json({ success: false, message: 'Không tìm thấy' });

    const childrenCount = await Industry.count({ where: { parentId: industry.id } });
    if (childrenCount > 0) return res.status(400).json({ success: false, message: 'Không thể xoá vì còn con' });

    await industry.destroy();
    res.json({ success: true, message: 'Xoá thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// API 7: LẤY DANH SÁCH PHẲNG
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