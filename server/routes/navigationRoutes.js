const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');
const ProductCategory = require('../models/ProductCategory');
const ProductItem = require('../models/ProductItem');
const Ecosystem = require('../models/Ecosystem');

/**
 * API: LẤY TOÀN BỘ DỮ LIỆU CHO THANH ĐIỀU HƯỚNG (NAVBAR)
 * GET /api/navigation
 * Endpoint này sẽ tổng hợp dữ liệu cho toàn bộ các mục trong menu chính.
 */
router.get('/', async (req, res) => {
  try {
    // --- 1. LẤY DỮ LIỆU ĐỘNG CHO MỤC "INDUSTRIES" ---
    // Logic này được chuyển từ file industryRoutes.js cũ để tập trung quản lý menu
    const industries = await Industry.findAll({
      raw: true,
      order: [['id', 'ASC']]
    });

    let industriesMenu = { type: 'sidebar', tabs: [] };
    if (industries && industries.length > 0) {
        const buildTree = (items, parentId = null) => {
          return items
            .filter(item => item.parentId === parentId)
            .map(item => ({
              ...item,
              children: buildTree(items, item.id)
            }));
        };

        const treeData = buildTree(industries, null);
        const rootNode = treeData.find(node => node.level === 1);
        
        const formattedMenu = rootNode ? rootNode.children.map(level2 => ({
          id: level2.id,
          name: level2.name,
          footerLink: {
            label: level2.footerLabel,
            path: level2.footerLink
          },
          content: (level2.children || []).map(level3 => ({
            title: level3.name,
            items: (level3.children || []).map(level4 => ({
              label: level4.name,
              path: level4.footerLink || level4.slug
            }))
          }))
        })) : [];
        
        industriesMenu.tabs = formattedMenu;
    }

    // --- 2. LẤY DỮ LIỆU ĐỘNG CHO "PRODUCTS" ---
    const productCategories = await ProductCategory.findAll({
      include: [{
        model: ProductItem,
        as: 'items',
        attributes: ['name', 'link'], // Chỉ lấy tên và link
        order: [['order', 'ASC']] // Sắp xếp item con
      }],
      order: [['order', 'ASC']] // Sắp xếp danh mục cha
    });

    // Kiểm tra nếu có dữ liệu trong DB thì dùng, không thì dùng dữ liệu mẫu (Fallback)
    let productsMenu;
    if (productCategories.length > 0) {
        productsMenu = {
          type: "product-complex",
          topRow: productCategories.filter(c => c.row === 'top').map(c => ({
              category: c.name,
              desc: c.description,
              image: c.image,
              items: c.items.map(i => ({ label: i.name, path: i.link || '#' }))
            })),
          bottomRow: productCategories.filter(c => c.row === 'bottom').map(c => ({
              category: c.name,
              desc: c.description,
              image: c.image,
              items: c.items.map(i => ({ label: i.name, path: i.link || '#' }))
            }))
        };
    } else {
        // Dữ liệu mẫu khi DB trống
        productsMenu = {
            type: "product-complex",
            topRow: [
              { category: "Drones", desc: "Aerial tools for your daily tasks", image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png", items: [{label: "DJI Matrice 350 RTK", path: "#"}, {label: "DJI Mavic 3 Enterprise", path: "#"}] },
              { category: "Payloads", desc: "Gather data from multiple angles", image: "https://www-cdn.djiits.com/cms/uploads/9f8b9350413009653063544521487532.png", items: [{label: "Zenmuse L2", path: "#"}, {label: "Zenmuse H30", path: "#"}] },
              { category: "Remote Solutions", desc: "For Roads Less Traveled", image: "https://www-cdn.djiits.com/cms/uploads/8624128527f54784e183748286903697.png", items: [{label: "DJI Dock 2", path: "#"}] },
            ],
            bottomRow: [
              { category: "Software", desc: "Create digital transformation", image: "https://www-cdn.djiits.com/cms/uploads/2f2329618165b4528198539276532483.png", items: [{label: "DJI FlightHub 2", path: "#"}, {label: "DJI Terra", path: "#"}] },
              { category: "Developer", desc: "Unleash enterprise potential", image: "https://www-cdn.djiits.com/cms/uploads/403487f71363677429d3326164228392.png", items: [{label: "Cloud API", path: "#"}, {label: "Mobile SDK", path: "#"}] },
              { category: "Accessories", desc: "Expand your capabilities", image: "https://www-cdn.djiits.com/cms/uploads/11824422329307779267232306733230.png", items: [{label: "D-RTK 2 Station", path: "#"}] },
            ]
        };
    }

    // --- 3. LẤY DỮ LIỆU ĐỘNG CHO "ECOSYSTEM" ---
    const ecosystems = await Ecosystem.findAll({
      order: [['order', 'ASC']]
    });

    let ecosystemMenu;
    if (ecosystems.length > 0) {
        ecosystemMenu = {
          type: "ecosystem-compact",
          columns: ecosystems.map(e => ({
            title: e.title,
            desc: e.description,
            link: e.link || '#'
          }))
        };
    } else {
        // Dữ liệu mẫu khi DB trống
        ecosystemMenu = {
            type: "ecosystem-compact",
            columns: [
              { title: "Danh mục giải pháp hệ sinh thái", desc: "Khám phá giải pháp hệ sinh thái DJI để mở rộng ứng dụng drone", link: "#" },
              { title: "DJI Developer", desc: "Tự động hóa drone DJI với các công cụ tùy chỉnh mạnh mẽ", link: "#" },
            ],
        };
    }

    // --- 4. DỮ LIỆU TĨNH (CHỈ CÒN SUPPORT & INSIGHTS) ---
    // Các mục đơn giản này có thể giữ tĩnh hoặc tạo model tương tự nếu cần
    const staticData = {
        Support: {
            type: "simple",
            columns: [
              { title: "Bảo mật dữ liệu", desc: "Ưu tiên dữ liệu của bạn", link: "/support/data-security" },
              { title: "Yêu cầu dịch vụ", desc: "Bắt đầu hành trình dịch vụ của bạn", link: "/support/service-request" },
              { title: "DJI Care Enterprise", desc: "Bảo vệ đội bay toàn diện", link: "/support/care" },
              { title: "Đào tạo UTC", desc: "Trung tâm đào tạo UAS" },
            ],
        },
        Insights: {
            type: "simple",
            columns: [
              { title: "Tin tức", desc: "Cập nhật xu hướng drone doanh nghiệp mới nhất", link: "/insights/news" },
            ],
        },
    };

    // --- 5. KẾT HỢP VÀ TRẢ VỀ CẤU TRÚC MENU HOÀN CHỈNH ---
    const finalMenuData = {
      Industries: industriesMenu,
      Products: productsMenu,
      Ecosystem: ecosystemMenu,
      ...staticData
    };

    res.json({ success: true, data: finalMenuData });

  } catch (err) {
    console.error("Lỗi khi tạo dữ liệu navigation:", err);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi lấy dữ liệu menu' });
  }
});

module.exports = router;