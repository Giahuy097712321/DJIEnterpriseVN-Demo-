import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdLanguage } from "react-icons/md";
import { useLanguage } from "../../../context/LanguageContext";
import { navigationText } from "../../../locales/navigation";
import Logo from "../../../assets/logo.png";
import "./navigation.css";

const API_URL = import.meta.env.VITE_API_URL ;

// --- HÀM HELPER: TỰ ĐỘNG TẠO SLUG NẾU API THIẾU ---
// Giúp link luôn hoạt động kể cả khi dữ liệu DB bị thiếu slug
const ensureSlug = (name) => {
  if (!name) return "";
  return name.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/([^0-9a-z-\s])/g, "")
    .replace(/(\s+)/g, "-")
    .replace(/^-+/g, "")
    .replace(/-+$/g, "");
};

const Navigation = () => {
  const [menuData, setMenuData] = useState({});
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const [langOpen, setLangOpen] = useState(false);
  const [language, setLanguage] = useState("VI");

  const { lang, setLang } = useLanguage();
  const t = navigationText[lang] || { menu: {}, common: {} };
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNavigationData = async () => {
      try {
        const response = await fetch(`${API_URL}/api/navigation`);
        const result = await response.json();
        if (result.success && result.data) {
          setMenuData(result.data);
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu navigation:", error);
      }
    };
    fetchNavigationData();
  }, []);

  useEffect(() => {
    setActiveSubTab(0);
  }, [hoveredMenu]);

  const handleLinkClick = () => {
    setHoveredMenu(null);
    setIsOpenMobile(false);
  };

  return (
    <>
      <nav className="navbar" onMouseLeave={() => setHoveredMenu(null)}>
        <div className="nav-container">
          <div className="nav-wrapper">
            <Link to="/" className="nav-logo" onClick={handleLinkClick}>
              <img src={Logo} alt="DJI Enterprise" className="nav-logo-img" />
            </Link>

            <div className="nav-menu-desktop">
              {Object.keys(menuData)
                .concat(["Learning Center", "Events"])
                .map((item) => {
                  const label = t.menu[item]?.label || (item === "Learning Center" ? t.common.learningCenter : item === "Events" ? t.common.events : item);
                  return (
                    <div key={item} className="nav-item" onMouseEnter={() => menuData[item] ? setHoveredMenu(item) : setHoveredMenu(null)}>
                      {item === "Learning Center" ? (
                        <a href="https://uavtrainningcenter.vn/" target="_blank" rel="noopener noreferrer" className="nav-link">{label}</a>
                      ) : (
                        <span className={`nav-link ${hoveredMenu === item ? "active" : ""}`}>{label}</span>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="nav-mobile-toggle">
              <button className="toggle-btn" onClick={() => setIsOpenMobile(!isOpenMobile)}>
                <svg className="icon-menu" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* --- MEGA MENU --- */}
        {hoveredMenu && menuData[hoveredMenu]?.type === "sidebar" && (
          <div className="mega-menu-overlay" onMouseEnter={() => setHoveredMenu(hoveredMenu)} onMouseLeave={() => setHoveredMenu(null)}>
            <div className="mega-menu-content">
              <div className="mm-sidebar-layout">
                <div className="mm-sidebar">
                  {menuData[hoveredMenu].tabs.map((tab, idx) => (
                    <div key={tab.id || idx} onMouseEnter={() => setActiveSubTab(idx)} className={`mm-tab-item ${activeSubTab === idx ? "active" : ""}`}>
                      {tab.name}
                    </div>
                  ))}
                </div>

                <div className="mm-content-area">
                  {menuData[hoveredMenu].tabs[activeSubTab] && (
                    <>
                      <div className="mm-grid-5">
                        {menuData[hoveredMenu].tabs[activeSubTab].content?.map((col, idx) => (
                          <div key={idx}>
                            <h4 className="mm-column-title">{col.title}</h4>
                            <ul className="mm-list">
                              {col.items?.map((subItem, sIdx) => {
                                // Xử lý link cho items con
                                const subSlug = subItem.slug || ensureSlug(subItem.name || subItem.label);
                                const subPath = subItem.path || `/industries/${subSlug}`;
                                return (
                                  <li key={sIdx}>
                                    <Link to={subPath} className="mm-list-link" onClick={handleLinkClick}>
                                      {subItem.label || subItem.name}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* --- FIX LỖI NÚT "TÌM HIỂU THÊM" --- */}
                      <div className="mm-footer-link-wrapper">
                        {(() => {
                          const tab = menuData[hoveredMenu].tabs[activeSubTab];
                          
                          // LOGIC MỚI: 
                          // 1. Nếu có slug chuẩn từ API -> Dùng luôn.
                          // 2. Nếu không có slug -> Tự tạo slug từ Tên (Name).
                          // Điều này đảm bảo "test 1" sẽ thành "test-1" thay vì link chết.
                          
                          let rawSlug = tab.slug;
                          if (!rawSlug && tab.name) {
                             rawSlug = ensureSlug(tab.name);
                          }

                          // Ưu tiên FooterLink nếu nó là đường dẫn cứng
                          let finalPath = "#";
                          
                          if (rawSlug) {
                             finalPath = `/industries/${rawSlug.replace(/^\//, '')}`;
                          } else if (typeof tab.footerLink === 'string') {
                             finalPath = tab.footerLink;
                          } else if (tab.footerLink?.path) {
                             finalPath = tab.footerLink.path;
                          }

                          return (
                            <Link 
                              to={finalPath} 
                              className="mm-footer-link" 
                              onClick={(e) => {
                                if (finalPath === "#") e.preventDefault();
                                handleLinkClick();
                              }}
                            >
                              {lang === "vi" ? `Tìm hiểu thêm về các giải pháp ${tab.name} >` : `Learn more about ${tab.name} solutions >`}
                            </Link>
                          );
                        })()}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navigation;