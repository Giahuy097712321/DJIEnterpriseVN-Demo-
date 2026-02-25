const express = require('express');
const router = express.Router();
const { QueryTypes } = require('sequelize');

// Import các Models
const Industry = require('../models/Industry');
const ProductCategory = require('../models/ProductCategory');
const ProductItem = require('../models/ProductItem');
// const Ecosystem = require('../models/Ecosystem');

/**
 * API: LẤY TOÀN BỘ DỮ LIỆU MENU (NAVBAR)
 * GET /api/navigation
 */
router.get('/', async (req, res) => {
  try {
    // =========================================================
    // 1. LẤY DỮ LIỆU "LĨNH VỰC" (INDUSTRIES)
    // =========================================================
    const industries = await Industry.findAll({
      raw: true,
      order: [['id', 'ASC']]
    });

    let industriesMenu = { type: 'sidebar', tabs: [] };
    
    if (industries && industries.length > 0) {
        // Hàm đệ quy xây dựng cây menu
        const buildTree = (items, parentId = null) => {
          return items
            .filter(item => item.parentId === parentId)
            .map(item => ({
              ...item,
              children: buildTree(items, item.id)
            }));
        };

        const treeData = buildTree(industries, null);
        // Lấy node gốc "Ngành nghề" (Level 1)
        const rootNode = treeData.find(node => node.level === 1);
        
        // Format dữ liệu theo cấu trúc Sidebar của Frontend
        const formattedMenu = rootNode ? rootNode.children.map(level2 => ({
          id: level2.id,
          name: level2.name,
          slug: level2.slug, // Dùng slug cho link
          footerLink: {
            label: level2.footerLabel,
            path: level2.footerLink || `/industries/${level2.slug}`
          },
          content: (level2.children || []).map(level3 => ({
            title: level3.name,
            items: (level3.children || []).map(level4 => ({
              label: level4.name,
              path: level4.footerLink || `/industries/${level4.slug}`
            }))
          }))
        })) : [];
        
        industriesMenu.tabs = formattedMenu;
    }

    // =========================================================
    // 2. LẤY DỮ LIỆU "SẢN PHẨM" (PRODUCTS) - [QUAN TRỌNG]
    // =========================================================
    const productCategories = await ProductCategory.findAll({
      include: [{
        model: ProductItem,
        as: 'items', // Phải khớp với alias trong ProductItem.js (ProductCategory.hasMany(..., { as: 'items' }))
        attributes: ['name', 'link'], 
        where: { comparison_only: false },
        required: false,
        order: [['order', 'ASC']] // Sắp xếp sản phẩm con
      }],
      order: [['order', 'ASC']] // Sắp xếp danh mục cha
    });

    // Cấu trúc mặc định cho menu Sản phẩm
    let productsMenu = {
        type: "product-complex",
        topRow: [],
        bottomRow: []
    };

    if (productCategories.length > 0) {
        // Phân loại danh mục vào hàng trên (top) hoặc dưới (bottom)
        productsMenu.topRow = productCategories
            .filter(c => c.row === 'top')
            .map(c => ({
                category: c.name,
                desc: c.description,
                image: c.image,
                items: c.items.map(i => ({ 
                    label: i.name, 
                    path: i.link || '#' 
                }))
            }));

        productsMenu.bottomRow = productCategories
            .filter(c => c.row === 'bottom')
            .map(c => ({
                category: c.name,
                desc: c.description,
                image: c.image,
                items: c.items.map(i => ({ 
                    label: i.name, 
                    path: i.link || '#' 
                }))
            }));
    }

    // =========================================================
    // 3. LẤY DỮ LIỆU "HỆ SINH THÁI" (ECOSYSTEM)
    // =========================================================
    // Giả sử bạn đã có model Ecosystem, nếu chưa có thì bỏ qua hoặc dùng dữ liệu tĩnh
    let ecosystemMenu = { type: "ecosystem-compact", columns: [] };
    try {
        const ecosystems = await Ecosystem.findAll({ order: [['order', 'ASC']] });
        if (ecosystems.length > 0) {
            ecosystemMenu.columns = ecosystems.map(e => ({
                title: e.title,
                desc: e.description,
                link: e.link || '#'
            }));
        }
    } catch (e) {
        // Nếu chưa có bảng Ecosystems thì dùng dữ liệu mẫu
        ecosystemMenu.columns = [
             { title: "Danh mục giải pháp hệ sinh thái", desc: "Khám phá giải pháp DJI...", link: "#" },
             { title: "DJI Developer", desc: "Tự động hóa drone DJI...", link: "#" }
        ];
    }

    // =========================================================
    // 4. TỔNG HỢP DỮ LIỆU (MAPPING KEY TIẾNG VIỆT)
    // =========================================================
    // Trả về Key Tiếng Việt để khớp với Frontend ("Sản phẩm", "Lĩnh vực"...)
    const finalMenuData = {
      "Lĩnh vực": industriesMenu,
      "Sản phẩm": productsMenu, // Dữ liệu động từ DB
      "Hệ sinh thái": ecosystemMenu,
      
      // Các mục tĩnh (hoặc có thể tạo bảng riêng nếu muốn động)
      "Hỗ trợ": {
        type: "simple",
        columns: [
          { title: "Bảo mật dữ liệu", desc: "Ưu tiên dữ liệu của bạn", link: "/support/data-security" },
          { title: "Yêu cầu dịch vụ", desc: "Bắt đầu hành trình dịch vụ", link: "/support/service-request" },
          { title: "DJI Care Enterprise", desc: "Bảo vệ đội bay toàn diện", link: "/support/care" },
          { title: "Đào tạo UTC", desc: "Trung tâm đào tạo UAS" }
        ]
      },
      "Tin tức": {
        type: "simple",
        columns: [
          { title: "Tin tức", desc: "Cập nhật xu hướng drone mới nhất", link: "/insights/news" },
          { title: "Câu chuyện người dùng", desc: "Các ứng dụng thực tế", link: "/insights/stories" }
        ]
      }
    };

    res.json({ success: true, data: finalMenuData });

  } catch (err) {
    console.error("Lỗi API Navigation:", err);
    res.status(500).json({ success: false, message: 'Lỗi server: ' + err.message });
  }
});

module.exports = router;