import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MdLanguage } from "react-icons/md";
// Đã loại bỏ import FaShoppingCart vì không dùng nữa
import { useLanguage } from "../../../context/LanguageContext";
// Import hình ảnh logo (Đường dẫn tương đối tính từ file này)
import LogoImg from "../../../assets/logo.png";
import './navigation.css';

const API_URL = import.meta.env.VITE_API_URL;

// --- DỮ LIỆU TĨNH BAN ĐẦU ---
const INITIAL_MENU_DATA = {
  "Lĩnh vực": { type: 'sidebar', tabs: [] }, // Placeholder chờ API
  "Sản phẩm": { type: 'product-complex', topRow: [], bottomRow: [] }, // Placeholder chờ API
  // // "Hệ sinh thái": {
  // //   type: 'ecosystem-compact',
  // //   columns: [
  // //     { title: 'Danh mục giải pháp hệ sinh thái', desc: 'Tìm hiểu giải pháp DJI Ecosystem để mở rộng ứng dụng Drone' },
  // //     { title: 'DJI Developer', desc: 'Tự động hóa Drone DJI với các công cụ tùy chỉnh mạnh mẽ' }
  // //   ]
  // },
  "Hỗ trợ": {
    type: 'simple',
    columns: [
      { title: 'Bảo mật dữ liệu', desc: 'Đặt dữ liệu của bạn lên hàng đầu', link: '/support/data-security' },
      { title: 'Yêu cầu dịch vụ', desc: 'Bắt đầu hành trình dịch vụ', link: '/support/service-request' },
      { title: 'DJI Care Enterprise', desc: 'Bảo vệ đội bay toàn diện', link: '/support/care' }
    ]
  },
  "Tin tức": {
    type: 'simple',
    columns: [
      { title: 'Blog', desc: 'Thông tin mới nhất về drone doanh nghiệp', link: '/blog' },
      { title: 'Câu chuyện người dùng', desc: 'Các nhà lãnh đạo ngành ứng dụng drone như thế nào' },
      { title: 'Tin tức', desc: 'Cập nhật xu hướng drone mới nhất', link: '/insights/news' },
      { title: 'Bản đồ cứu hộ', desc: 'Drone đã giúp cứu người trên khắp thế giới' }
    ]
  }
};

// Hàm helper tạo slug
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
  const [menuData, setMenuData] = useState(INITIAL_MENU_DATA);
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);

  const { lang, setLang } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);

  // --- GỌI API ---
  useEffect(() => {
    const fetchNavigation = async () => {
      try {
        const response = await fetch(`${API_URL}/api/navigation`);
        const result = await response.json();

        if (result.success && result.data) {
          const apiData = result.data;

          setMenuData(prevData => {
            return {
              ...prevData,
              "Lĩnh vực": apiData.Industries || apiData["Lĩnh vực"] || prevData["Lĩnh vực"],
              "Sản phẩm": apiData.Products || apiData["Sản phẩm"] || prevData["Sản phẩm"],
              // "Hệ sinh thái": apiData.Ecosystem || apiData["Hệ sinh thái"] || prevData["Hệ sinh thái"],
              "Hỗ trợ": { ...prevData["Hỗ trợ"], ...apiData.Support },
              "Tin tức": { ...prevData["Tin tức"], ...apiData.Insights }
            };
          });
        }
      } catch (error) {
        console.error("Lỗi tải menu:", error);
      }
    };
    fetchNavigation();
  }, []);

  useEffect(() => {
    setActiveSubTab(0);
  }, [hoveredMenu]);

  const handleLinkClick = () => {
    setHoveredMenu(null);
    setIsOpenMobile(false);
    setLangOpen(false);
  };

  const handleLangSelect = (selectedLang) => {
    setLang(selectedLang);
    setLangOpen(false);
  };

  return (
    <nav className="navbar" onMouseLeave={() => { setHoveredMenu(null); setLangOpen(false); }}>
      <div className="nav-container">
        <div className="nav-wrapper">

          {/* LOGO - ĐÃ THAY ĐỔI DÙNG HÌNH ẢNH */}
          <Link to="/" className="nav-logo" onClick={handleLinkClick}>
            <img src={LogoImg} alt="DJI Enterprise" className="nav-logo-img" />
          </Link>

          {/* DESKTOP MENU */}
          <div className="nav-menu-desktop">
            {Object.keys(menuData).concat(['Hệ sinh thái', 'Trung tâm đào tạo', 'Sự kiện'])
              .map((item) => (
                <div
                  key={item}
                  className="nav-item"
                  onMouseEnter={() => {
                    if (menuData[item]) {
                      setHoveredMenu(item);
                      setLangOpen(false);
                    } else {
                      setHoveredMenu(null);
                    }
                  }}
                >
                  {item === 'Trung tâm đào tạo' ? (
                    <a href="https://uavtrainningcenter.vn/" target="_blank" rel="noreferrer" className="nav-link">{item}</a>
                  ) :
                    item === 'Sự kiện' ? (
                      <Link to="/events" className="nav-link">{item}</Link>
                    ) :
                      item === 'Hệ sinh thái' ? (
                        <Link to="/ecosystem" className="nav-link">{item}</Link>
                      ) :
                        item === 'Lĩnh vực' ? (
                          <span className={`nav-link ${hoveredMenu === item ? 'active' : ''}`}>{item}</span>
                        ) : item === 'Sản phẩm' ? (
                          <Link to="/product" className={`nav-link ${hoveredMenu === item ? 'active' : ''}`} onClick={() => handleLinkClick()}>{item}</Link>
                        ) : (
                          <Link
                            to={menuData[item]?.type === 'sidebar' ? '/industries' : '#'}
                            className={`nav-link ${hoveredMenu === item ? 'active' : ''}`}
                            onClick={(e) => {
                              if (menuData[item]) handleLinkClick();
                            }}
                          >
                            {item}
                          </Link>
                        )}
                </div>
              ))}
          </div>

          {/* RIGHT BUTTONS & LANGUAGE */}
          <div className="nav-buttons">

            {/* 1. NGÔN NGỮ */}
            <div className="language-selector" style={{ position: 'relative', marginRight: 10 }}>
              <button
                className="btn-lang"
                onClick={() => { setLangOpen(!langOpen); setHoveredMenu(null); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <MdLanguage size={24} color="#333" />
              </button>

              {langOpen && (
                <div className="lang-dropdown" style={{
                  position: 'absolute', top: '100%', right: 0,
                  background: 'white', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  borderRadius: 4, padding: '5px 0', minWidth: 100, zIndex: 1000
                }}>
                  <div
                    className={`lang-item ${lang === 'vi' ? 'active' : ''}`}
                    onClick={() => handleLangSelect('vi')}
                    style={{ padding: '8px 15px', cursor: 'pointer', fontSize: 14, fontWeight: lang === 'vi' ? 'bold' : 'normal' }}
                  >
                    Tiếng Việt
                  </div>
                  <div
                    className={`lang-item ${lang === 'en' ? 'active' : ''}`}
                    onClick={() => handleLangSelect('en')}
                    style={{ padding: '8px 15px', cursor: 'pointer', fontSize: 14, fontWeight: lang === 'en' ? 'bold' : 'normal' }}
                  >
                    English
                  </div>
                </div>
              )}
            </div>

            {/* 2. NÚT LIÊN HỆ */}
            <Link to="/contact" className="btn-contact">Liên hệ</Link>

            {/* ĐÃ XÓA NÚT CỬA HÀNG Ở ĐÂY */}

          </div>

          {/* MOBILE TOGGLE */}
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
      {hoveredMenu && menuData[hoveredMenu] && (
        <div
          className="mega-menu-overlay"
          onMouseEnter={() => setHoveredMenu(hoveredMenu)}
          onMouseLeave={() => setHoveredMenu(null)}
        >
          <div className="mega-menu-content">

            {/* LAYOUT: SIDEBAR (Lĩnh vực) */}
            {menuData[hoveredMenu].type === 'sidebar' && (
              <div className="mm-sidebar-layout">
                <div className="mm-sidebar">
                  {menuData[hoveredMenu].tabs?.map((tab, idx) => (
                    <div key={idx} onMouseEnter={() => setActiveSubTab(idx)} className={`mm-tab-item ${activeSubTab === idx ? 'active' : ''}`}>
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
                                const subSlug = subItem.slug || ensureSlug(subItem.label || subItem.name || subItem);
                                const subPath = subItem.path || `/industries/${subSlug}`;
                                const label = typeof subItem === 'object' ? (subItem.label || subItem.name) : subItem;
                                return (
                                  <li key={sIdx}>
                                    <Link to={subPath} className="mm-list-link" onClick={handleLinkClick}>{label}</Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="mm-footer-link-wrapper">
                        {(() => {
                          const tab = menuData[hoveredMenu].tabs[activeSubTab];
                          let footerPath = "#";
                          let footerLabel = `Tìm hiểu thêm về giải pháp ${tab.name} >`;
                          if (tab.footerLink) {
                            if (typeof tab.footerLink === 'string') footerPath = tab.footerLink;
                            else { footerPath = tab.footerLink.path || footerPath; footerLabel = tab.footerLink.label || footerLabel; }
                          } else {
                            const tabSlug = tab.slug || ensureSlug(tab.name);
                            footerPath = `/industries/${tabSlug}`;
                          }
                          return <Link to={footerPath} className="mm-footer-link" onClick={handleLinkClick}>{footerLabel}</Link>;
                        })()}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* LAYOUT: PRODUCT COMPLEX (Sản phẩm) */}
            {menuData[hoveredMenu].type === 'product-complex' && (
              <div className="mm-product-layout">
                <div className="mm-prod-row">
                  {menuData[hoveredMenu].topRow?.map((col, idx) => (
                    <div key={idx} className="mm-prod-card">
                      <div className="mm-prod-img-wrapper"><img src={col.image} alt={col.category} className="mm-prod-img" /></div>
                      <div className="mm-prod-content">
                        <h4 className="mm-prod-category">{col.category}</h4>
                        <p className="mm-prod-desc">{col.desc}</p>
                        <ul className="mm-prod-list">
                          {col.items?.map((item, iIdx) => (
                            <li key={iIdx} className="mm-prod-item">
                              {typeof item === 'object' ?
                                <Link to={item.link || '#'} className="mm-prod-link" onClick={handleLinkClick}>{item.label || item.name}</Link> :
                                <a href="#" className="mm-prod-link">{item}</a>
                              }
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mm-prod-divider"></div>
                <div className="mm-prod-row">
                  {menuData[hoveredMenu].bottomRow?.map((col, idx) => (
                    <div key={idx} className="mm-prod-card">
                      <div className="mm-prod-img-wrapper"><img src={col.image} alt={col.category} className="mm-prod-icon" /></div>
                      <div className="mm-prod-content">
                        <h4 className="mm-prod-category">{col.category}</h4>
                        <p className="mm-prod-desc">{col.desc}</p>
                        <ul className="mm-prod-list">
                          {col.items?.map((item, iIdx) => (
                            <li key={iIdx} className="mm-prod-item">
                              {typeof item === 'object' ?
                                <Link to={item.link || '#'} className="mm-prod-link" onClick={handleLinkClick}>{item.label || item.name}</Link> :
                                <a href="#" className="mm-prod-link">{item}</a>
                              }
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LAYOUT: ECOSYSTEM */}
            {menuData[hoveredMenu].type === 'ecosystem-compact' && (
              <div className="mm-ecosystem-layout">
                {menuData[hoveredMenu].columns?.map((col, idx) => (
                  <div key={idx} className="mm-ecosystem-col">
                    <h4 className="mm-eco-title">{col.title}</h4>
                    <p className="mm-eco-desc">{col.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {/* LAYOUT: SIMPLE */}
            {menuData[hoveredMenu].type === 'simple' && (
              <div className="mm-simple-container">
                <div className="mm-grid-4">
                  {menuData[hoveredMenu].columns?.map((col, idx) => (
                    <div key={idx} className="mm-simple-col">
                      {col.link ? (
                        <Link to={col.link} className="mm-simple-desc" onClick={handleLinkClick}>
                          <h4 className="mm-column-title" style={{ marginBottom: '4px' }}>{col.title}</h4>
                          <span>{col.desc}</span>
                        </Link>
                      ) : (
                        <div className="mm-simple-desc">
                          <h4 className="mm-column-title" style={{ marginBottom: '4px' }}>{col.title}</h4>
                          <span>{col.desc}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MOBILE MENU */}
      {isOpenMobile && (
        <div className="mobile-menu-drawer">
          <div className="mobile-menu-placeholder">
            Menu Mobile...
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;