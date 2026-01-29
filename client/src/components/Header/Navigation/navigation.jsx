import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdLanguage } from "react-icons/md";
import { IoMdArrowDropdown } from "react-icons/io";
import { useLanguage } from "../../../context/LanguageContext";
import { navigationText } from "../../../locales/navigation";
import "./navigation.css";

// Định nghĩa API URL (Lấy từ biến môi trường hoặc mặc định localhost)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Navigation = () => {
  // --- STATE QUẢN LÝ MENU (HOÀN TOÀN ĐỘNG) ---
  const [menuData, setMenuData] = useState({});
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const [langOpen, setLangOpen] = useState(false);
  const [language, setLanguage] = useState("VI");
  const [mobileActiveMenu, setMobileActiveMenu] = useState(null);

  const { lang, setLang } = useLanguage();
  const t = navigationText[lang] || { menu: {}, common: {} };

  const navigate = useNavigate();

  // --- GỌI API LẤY TOÀN BỘ DỮ LIỆU NAVIGATION ---
  useEffect(() => {
    const controller = new AbortController();

    const fetchNavigationData = async () => {
      try {
        // Gọi đến endpoint mới để lấy toàn bộ cấu trúc menu
        const response = await fetch(`${API_URL}/api/navigation`, { signal: controller.signal });
        
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const result = await response.json();

        if (result.success && result.data) {
          setMenuData(result.data);
        } else {
          console.error("API không trả về dữ liệu menu hợp lệ:", result);
          setMenuData({});
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error("Lỗi khi tải dữ liệu navigation:", error);
        setMenuData({}); // Set về rỗng nếu có lỗi
      }
    };

    fetchNavigationData();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    setActiveSubTab(0);
  }, [hoveredMenu]);

  const handleLinkClick = () => {
    setHoveredMenu(null);
    setIsOpenMobile(false);
  };

  const handleProductClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleLinkClick();
    console.log("Navigating to /product");
    navigate("/product");
  };

  return (
    <>
      <nav className="navbar" onMouseLeave={() => setHoveredMenu(null)}>
        <div className="nav-container">
          <div className="nav-wrapper">
            <Link to="/" className="nav-logo" onClick={handleLinkClick}>
              <span className="logo-text">DJI</span>
              <span className="logo-sub">Enterprise</span>
            </Link>

            <div className="nav-menu-desktop">
              {Object.keys(menuData)
                .concat(["Learning Center", "Events"])
                .map((item) => {
                  const isExternal = item === "Learning Center";
                  const isProduct = item === "Products";

                  const label =
                    t.menu[item]?.label ||
                    (item === "Learning Center"
                      ? t.common.learningCenter
                      : item === "Events"
                        ? t.common.events
                        : item);

                  return (
                    <div
                      key={item}
                      className="nav-item"
                      onMouseEnter={() =>
                        menuData[item]
                          ? setHoveredMenu(item)
                          : setHoveredMenu(null)
                      }
                    >
                      {isExternal ? (
                        <a
                          href="https://uavtrainningcenter.vn/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nav-link"
                        >
                          {label}
                        </a>
                      ) : isProduct ? (
                        <div
                          className={`nav-link ${hoveredMenu === item ? "active" : ""
                            }`}
                          onClick={handleProductClick}
                          role="button"
                          tabIndex={0}
                        >
                          {label}
                        </div>
                      ) : (
                        <span
                          className={`nav-link ${hoveredMenu === item ? "active" : ""
                            }`}
                        >
                          {label}
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="nav-buttons">
              <Link to="/contact" className="btn-contact">
                {t.common.contact || "Contact"}
              </Link>
              <div className="lang-dropdown">
                <button
                  className="lang-btn"
                  onClick={() => setLangOpen(!langOpen)}
                >
                  <MdLanguage size={18} />
                  <span>{language}</span>
                </button>
                {langOpen && (
                  <div className="lang-menu">
                    <div
                      className={`lang-item ${language === "VI" ? "active" : ""
                        }`}
                      onClick={() => {
                        setLang("vi");
                        setLanguage("VI");
                        setLangOpen(false);
                      }}
                    >
                      Tiếng Việt
                    </div>
                    <div
                      className={`lang-item ${language === "EN" ? "active" : ""
                        }`}
                      onClick={() => {
                        setLang("en");
                        setLanguage("EN");
                        setLangOpen(false);
                      }}
                    >
                      English
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="nav-mobile-toggle">
              <button
                className="toggle-btn"
                onClick={() => setIsOpenMobile(!isOpenMobile)}
              >
                <svg
                  className="icon-menu"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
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
              {/* SIDEBAR LAYOUT (DÙNG CHO INDUSTRIES) */}
              {menuData[hoveredMenu].type === "sidebar" && (
                <div className="mm-sidebar-layout">
                  {/* BẬC 2: SIDEBAR TRÁI */}
                  <div className="mm-sidebar">
                    {menuData[hoveredMenu].tabs.length > 0 ? (
                      menuData[hoveredMenu].tabs.map((tab, idx) => (
                        <div
                          key={idx}
                          onMouseEnter={() => setActiveSubTab(idx)}
                          className={`mm-tab-item ${activeSubTab === idx ? "active" : ""
                            }`}
                        >
                          {tab.name}
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: 20, color: "#999" }}>
                        Đang cập nhật...
                      </div>
                    )}
                  </div>

                  {/* BẬC 3 & 4: NỘI DUNG PHẢI */}
                  <div className="mm-content-area">
                    {menuData[hoveredMenu].tabs[activeSubTab] && (
                      <>
                        <div className="mm-grid-5">
                          {menuData[hoveredMenu].tabs[activeSubTab].content?.map(
                            (col, idx) => (
                              <div key={idx}>
                                {/* BẬC 3: TITLE */}
                                <h4 className="mm-column-title">{col.title}</h4>
                                <ul className="mm-list">
                                  {/* BẬC 4: ITEMS */}
                                  {col.items?.map((subItem, sIdx) => {
                                    // Chuẩn hóa dữ liệu
                                    const label = typeof subItem === "object" ? subItem.label : subItem;
                                    const path = typeof subItem === "object" ? subItem.path : "#";

                                    return (
                                      <li key={sIdx}>
                                        <Link
                                          to={path}
                                          className="mm-list-link"
                                          onClick={handleLinkClick}
                                        >
                                          {label}
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            )
                          )}
                        </div>
                        {/* FOOTER LINK CỦA BẬC 2 */}
                        <div className="mm-footer-link-wrapper">
                          {menuData[hoveredMenu].tabs[activeSubTab].footerLink && (
                            typeof menuData[hoveredMenu].tabs[activeSubTab].footerLink === "object" ? (
                              <Link
                                to={
                                  menuData[hoveredMenu].tabs[activeSubTab]
                                    .footerLink.path || "#"
                                }
                                className="mm-footer-link"
                                onClick={handleLinkClick}
                              >
                                {
                                  menuData[hoveredMenu].tabs[activeSubTab]
                                    .footerLink.label
                                }
                              </Link>
                            ) : (
                              <a href="#" className="mm-footer-link">
                                {
                                  menuData[hoveredMenu].tabs[activeSubTab]
                                    .footerLink
                                }
                              </a>
                            )
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* PRODUCT COMPLEX LAYOUT */}
              {menuData[hoveredMenu].type === "product-complex" && (
                <div className="mm-product-layout">
                  <div className="mm-prod-row">
                    {menuData[hoveredMenu].topRow.map((col, idx) => (
                      <div key={idx} className="mm-prod-card">
                        <div className="mm-prod-img-wrapper">
                          <img
                            src={col.image}
                            alt={col.category}
                            className="mm-prod-img"
                          />
                        </div>
                        <div className="mm-prod-content">
                          <h4 className="mm-prod-category">{col.category}</h4>
                          <span className="mm-prod-desc">{col.desc}</span>
                          <ul className="mm-prod-list">
                            {col.items.map((it, i) => {
                              const label = typeof it === 'object' ? it.label : it;
                              const path = typeof it === 'object' ? it.path : '#';
                              return (
                                <li key={i} className="mm-prod-item">
                                  <Link to={path} className="mm-prod-link" onClick={handleLinkClick}>
                                    {label}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mm-prod-divider"></div>
                  <div className="mm-prod-row">
                    {menuData[hoveredMenu].bottomRow.map((col, idx) => (
                      <div key={idx} className="mm-prod-card">
                        <div className="mm-prod-img-wrapper">
                          <img
                            src={col.image}
                            alt={col.category}
                            className="mm-prod-img"
                          />
                        </div>
                        <div className="mm-prod-content">
                          <h4 className="mm-prod-category">{col.category}</h4>
                          <span className="mm-prod-desc">{col.desc}</span>
                          <ul className="mm-prod-list">
                            {col.items.map((it, i) => {
                              const label = typeof it === 'object' ? it.label : it;
                              const path = typeof it === 'object' ? it.path : '#';
                              return (
                                <li key={i} className="mm-prod-item">
                                  <Link to={path} className="mm-prod-link" onClick={handleLinkClick}>
                                    {label}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ECOSYSTEM */}
              {menuData[hoveredMenu].type === "ecosystem-compact" && (
                <div className="mm-ecosystem-layout">
                  {menuData[hoveredMenu].columns.map((col, idx) => (
                    <div key={idx} className="mm-ecosystem-col">
                      <h4 className="mm-eco-title">{col.title}</h4>
                      <p className="mm-eco-desc">{col.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* SIMPLE */}
              {menuData[hoveredMenu].type === "simple" && (
                <div className="mm-simple-container">
                  <div className="mm-grid-4">
                    {menuData[hoveredMenu].columns.map((col, idx) => (
                      <div key={idx} className="mm-simple-col">
                        <Link
                          to={col.link || "#"}
                          className="mm-simple-desc"
                          onClick={handleLinkClick}
                        >
                          <h4 className="mm-column-title">{col.title}</h4>
                          <span>{col.desc}</span>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- MOBILE MENU --- */}
        {isOpenMobile && (
          <div className="mobile-menu-drawer">
            <div className="mobile-menu">
              {Object.keys(menuData)
                .concat(["Learning Center", "Events"])
                .map((item) => {
                  const hasSubMenu = !!menuData[item];
                  const isOpen = mobileActiveMenu === item;
                  const label =
                    t.menu[item]?.label ||
                    (item === "Learning Center"
                      ? t.common.learningCenter
                      : item === "Events"
                        ? t.common.events
                        : item);

                  return (
                    <div key={item} className="mobile-menu-item">
                      {/* HEADER */}
                      {item === "Learning Center" ? (
                        /* LEARNING CENTER – LINK NGOÀI */
                        <div
                          className="mobile-menu-header"
                          onClick={() => {
                            handleLinkClick();
                            window.open(
                              "https://uavtrainningcenter.vn/",
                              "_blank"
                            );
                          }}
                        >
                          <span>{label}</span>
                        </div>
                      ) : item === "Products" ? (
                        /* PRODUCTS – VỪA LINK VỪA CÓ SUBMENU */
                        <div
                          className="mobile-menu-header"
                          style={{ padding: 0 }}
                        >
                          <div
                            onClick={(e) => {
                              e.preventDefault();
                              handleLinkClick();
                              navigate("/product");
                            }}
                            style={{
                              flex: 1,
                              padding: "15px 0",
                              cursor: "pointer",
                              fontWeight: 500,
                            }}
                          >
                            {label}
                          </div>
                          <div
                            onClick={() =>
                              setMobileActiveMenu(isOpen ? null : item)
                            }
                            style={{
                              padding: "15px 0 15px 20px",
                              cursor: "pointer",
                              display: "flex",
                            }}
                          >
                            <span className={`arrow ${isOpen ? "open" : ""}`}>
                              <IoMdArrowDropdown />
                            </span>
                          </div>
                        </div>
                      ) : (
                        /* MENU BÌNH THƯỜNG */
                        <div
                          className="mobile-menu-header"
                          onClick={() =>
                            hasSubMenu
                              ? setMobileActiveMenu(isOpen ? null : item)
                              : handleLinkClick()
                          }
                        >
                          <span>{label}</span>
                          {hasSubMenu && (
                            <span className={`arrow ${isOpen ? "open" : ""}`}>
                              <IoMdArrowDropdown />
                            </span>
                          )}
                        </div>
                      )}

                      {/* SUBMENU MOBILE */}
                      {hasSubMenu && isOpen && (
                        <div className="mobile-submenu">
                          {/* SIDEBAR TYPE */}
                          {menuData[item].type === "sidebar" &&
                            menuData[item].tabs.map((tab, idx) => (
                              <div key={idx} style={{ marginBottom: "15px" }}>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    marginBottom: "5px",
                                  }}
                                >
                                  {tab.name}
                                </div>
                                <div style={{ paddingLeft: "10px" }}>
                                  {tab.content?.map((c, ci) => (
                                    <div key={ci}>
                                      {c.items?.map((it, i) => {
                                        const label =
                                          typeof it === "object"
                                            ? it.label
                                            : it;
                                        return (
                                          <div
                                            key={i}
                                            style={{
                                              fontSize: "14px",
                                              color: "#555",
                                              marginBottom: "3px",
                                            }}
                                          >
                                            {label}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}

                          {/* PRODUCT COMPLEX */}
                          {menuData[item].type === "product-complex" &&
                            [
                              ...menuData[item].topRow,
                              ...menuData[item].bottomRow,
                            ].map((col, idx) => (
                              <div key={idx} style={{ marginBottom: "10px" }}>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    fontSize: "14px",
                                  }}
                                >
                                  {col.category}
                                </div>
                                <ul
                                  style={{
                                    paddingLeft: "15px",
                                    margin: "5px 0",
                                  }}
                                >
                                  {col.items.map((it, i) => {
                                    const label = typeof it === 'object' ? it.label : it;
                                    return (
                                      <li key={i} style={{ fontSize: "13px", color: "#666" }}>
                                        {label}
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            ))}

                          {/* SIMPLE / ECOSYSTEM */}
                          {(menuData[item].type === "simple" ||
                            menuData[item].type === "ecosystem-compact") &&
                            menuData[item].columns.map((col, idx) => (
                              <Link
                                key={idx}
                                to={col.link || "#"}
                                onClick={handleLinkClick}
                                style={{
                                  display: "block",
                                  marginBottom: "10px",
                                  textDecoration: "none",
                                  color: "#333",
                                }}
                              >
                                <div
                                  style={{
                                    fontWeight: 600,
                                    fontSize: "14px",
                                  }}
                                >
                                  {col.title}
                                </div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    color: "#777",
                                  }}
                                >
                                  {col.desc}
                                </div>
                              </Link>
                            ))}
                        </div>
                      )}
                    </div>
                  );
                })}

              {/* LANGUAGE */}
              <div className="mobile-lang-section">
                <div className="mobile-lang-options">
                  <div
                    className="mobile-lang-item"
                    onClick={() => setLanguage("EN")}
                  >
                    English
                  </div>
                  <div
                    className="mobile-lang-item"
                    onClick={() => setLanguage("VI")}
                  >
                    Tiếng Việt
                  </div>
                </div>
              </div>

              {/* CONTACT */}
              <Link
                to="/contact"
                className="mobile-contact-btn"
                onClick={handleLinkClick}
              >
                Contact Us
              </Link>
            </div>
          </div>
        )}

      </nav>
    </>
  );
};

export default Navigation;