import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MdLanguage } from "react-icons/md";
import { IoMdArrowDropdown } from "react-icons/io";
import { useLanguage } from "../../../context/LanguageContext";
import { navigationText } from "../../../locales/navigation";
import "./navigation.css";

// ... (Giữ nguyên phần const menuData) ...
const menuData = {
  Industries: {
    type: "sidebar",
    tabs: [
      {
        name: "An toàn công cộng",
        footerLink: {
          label: "Tìm hiểu thêm về giải pháp An toàn công cộng >",
          path: "/industries/public-safety",
        },
        content: [
          {
            title: "Thực thi pháp luật",
            items: [
              {
                label: "Nhận thức tình huống",
                path: "/industries/public-safety/situational-awareness",
              },
              "Ứng phó ban đầu",
              "Tái dựng va chạm",
            ],
          },
          {
            title: "Phòng cháy chữa cháy",
            items: ["Cháy đô thị", "Cháy rừng", "Ứng phó bổ sung"],
          },
          {
            title: "Ứng phó khẩn cấp",
            items: ["Ứng phó thảm họa"],
          },
          {
            title: "Tìm kiếm & Cứu nạn",
            items: ["Tìm kiếm & Cứu nạn"],
          },
          {
            title: "An ninh tư nhân",
            items: ["An ninh tư nhân"],
          },
        ],
      },
      {
        name: "Không gian địa lý",
        footerLink: {
          label: "Tìm hiểu thêm về giải pháp Không gian địa lý >",
          path: "#",
        },
        content: [
          {
            title: "Đo đạc & Bản đồ",
            items: ["Khảo sát đất đai", "Quy hoạch đô thị"],
          },
          {
            title: "AEC",
            items: ["Giám sát xây dựng"],
          },
        ],
      },
      {
        name: "Kiểm tra",
        footerLink: {
          label: "Tìm hiểu thêm về giải pháp Kiểm tra >",
          path: "#",
        },
        content: [
          {
            title: "Năng lượng",
            items: ["Kiểm tra đường dây điện"],
          },
          {
            title: "Dầu khí",
            items: ["Kiểm tra đường ống"],
          },
        ],
      },
    ],
  },

 Products: {
    type: "product-complex",
    topRow: [
      {
        category: "Drones", // Đã đổi tên cho giống hình
        desc: "Aerial tools for your daily tasks",
        // Bạn nhớ thay link ảnh thật của bạn vào đây
        image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png", 
        items: ["DJI Matrice 400", "Matrice 350 RTK", "DJI Matrice 4 Series", "DJI Mavic 3 Enterprise Series", "DJI FlyCart 30"],
      },
      {
        category: "Payloads",
        desc: "Gather data from multiple angles",
        image: "https://www-cdn.djiits.com/cms/uploads/9f8b9350413009653063544521487532.png", // Ảnh minh họa camera
        items: ["Zenmuse L2", "Zenmuse H30 Series", "Zenmuse H20N", "Zenmuse P1"],
      },
      {
        category: "Remote Drone Operation Solutions",
        desc: "For Roads Less Traveled",
        image: "https://www-cdn.djiits.com/cms/uploads/8624128527f54784e183748286903697.png", // Ảnh minh họa Dock
        items: ["DJI Dock 3", "DJI Dock 2", "DJI Dock"],
      },
    ],
    // Dữ liệu hàng dưới
    bottomRow: [
      {
        category: "Software",
        desc: "Create digital transformation",
        image: "https://www-cdn.djiits.com/cms/uploads/2f2329618165b4528198539276532483.png", // Ảnh icon đám mây
        items: ["DJI FlightHub 2", "DJI Terra", "DJI Modify", "DJI DeliveryHub"],
      },
      {
        category: "Developer Technologies",
        desc: "Unleash enterprise potential",
        image: "https://www-cdn.djiits.com/cms/uploads/403487f71363677429d3326164228392.png", // Ảnh icon API
        items: ["Cloud API", "Mobile SDK", "Payload SDK"],
      },
      {
        category: "Accessories",
        desc: "Expand your capabilities",
        image: "https://www-cdn.djiits.com/cms/uploads/11824422329307779267232306733230.png", // Ảnh phụ kiện
        items: ["DJI FlightHub 2 AIO", "Manifold 3", "D-RTK 2 Mobile Station"],
      },
    ],
  },
  Ecosystem: {
    type: "ecosystem-compact",
    columns: [
      {
        title: "Danh mục giải pháp hệ sinh thái",
        desc: "Khám phá giải pháp hệ sinh thái DJI để mở rộng ứng dụng drone",
      },
      {
        title: "DJI Developer",
        desc: "Tự động hóa drone DJI với các công cụ tùy chỉnh mạnh mẽ",
      },
    ],
  },

  Support: {
    type: "simple",
    columns: [ 
      {
        title: "Bảo mật dữ liệu",
        desc: "Ưu tiên dữ liệu của bạn",
        link: "/support/data-security",
      },
      {
        title: "Yêu cầu dịch vụ",
        desc: "Bắt đầu hành trình dịch vụ của bạn",
        link: "/support/service-request",
      },
      {
        title: "DJI Care Enterprise",
        desc: "Bảo vệ đội bay toàn diện",
        link: "/support/care",
      },
      {
        title: "Đào tạo UTC",
        desc: "Trung tâm đào tạo UAS",
      },
    ],
  },

  Insights: {
    type: "simple",
    columns: [
      {
        title: "Tin tức",
        desc: "Cập nhật xu hướng drone doanh nghiệp mới nhất",
        link: "/insights/news",
      },
    ],
  },
};

const Navigation = () => {
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const [langOpen, setLangOpen] = useState(false);
  const [language, setLanguage] = useState("VI");
  const [mobileActiveMenu, setMobileActiveMenu] = useState(null);
  const { lang, setLang } = useLanguage();
  const t = navigationText[lang];

  useEffect(() => {
    setActiveSubTab(0);
  }, [hoveredMenu]);
  const handleLinkClick = () => {
    setHoveredMenu(null);
    setIsOpenMobile(false);
  };
  const renderMobileSubMenu = (menuKey) => {
    const menu = menuData[menuKey];
    if (!menu) return null;

    // Sidebar (Industries)
    if (menu.type === "sidebar") {
      return (
        <div className="mobile-submenu-content">
          {menu.tabs.map((tab, idx) => (
            <div key={idx} className="mobile-submenu-section">
              <h4 className="mobile-submenu-title">{tab.name}</h4>
              {tab.content.map((col, cIdx) => (
                <div key={cIdx} className="mobile-submenu-group">
                  <strong>{col.title}</strong>
                  <ul>
                    {col.items.map((item, i) => (
                      <li key={i}>
                        {typeof item === "object" ? (
                          <Link
                            to={item.path}
                            onClick={handleLinkClick}
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <span>{item}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }

    // Product complex
    if (menu.type === "product-complex") {
      return (
        <div className="mobile-submenu-content">
          {[...menu.topRow, ...menu.bottomRow].map((col, idx) => (
            <div key={idx} className="mobile-submenu-section">
              <h4 className="mobile-submenu-title">{col.category}</h4>
              <ul>
                {col.items.map((item, i) => (
                  <li key={i}>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    }

    // Simple / Ecosystem
    if (menu.type === "simple" || menu.type === "ecosystem-compact") {
      return (
        <div className="mobile-submenu-content">
          {menu.columns.map((col, idx) => (
            <Link
              key={idx}
              to={col.link || "#"}
              className="mobile-submenu-link"
              onClick={handleLinkClick}
            >
              <strong>{col.title}</strong>
              <p>{col.desc}</p>
            </Link>
          ))}
        </div>
      );
    }

    return null;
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
                      ) : (
                        <span
                          className={`nav-link ${hoveredMenu === item ? "active" : ""}`}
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
                {t.common.contact}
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
                      className={`lang-item ${language === "VI" ? "active" : ""}`}
                      onClick={() => {
                        setLang("vi");
                        setLanguage("VI");
                        setLangOpen(false);
                      }}
                    >
                      Tiếng Việt
                    </div>
                    <div
                      className={`lang-item ${language === "EN" ? "active" : ""}`}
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

        {hoveredMenu && menuData[hoveredMenu] && (
          <div
            className="mega-menu-overlay"
            onMouseEnter={() => setHoveredMenu(hoveredMenu)}
            onMouseLeave={() => setHoveredMenu(null)}
          >
            <div className="mega-menu-content">
              {menuData[hoveredMenu].type === "sidebar" && (
                <div className="mm-sidebar-layout">
                  <div className="mm-sidebar">
                    {menuData[hoveredMenu].tabs.map((tab, idx) => (
                      <div
                        key={idx}
                        onMouseEnter={() => setActiveSubTab(idx)}
                        className={`mm-tab-item ${activeSubTab === idx ? "active" : ""}`}
                      >
                        {tab.name}
                      </div>
                    ))}
                  </div>
                  <div className="mm-content-area">
                    <div className="mm-grid-5">
                      {menuData[hoveredMenu].tabs[activeSubTab].content.map(
                        (col, idx) => (
                          <div key={idx}>
                            <h4 className="mm-column-title">{col.title}</h4>
                            <ul className="mm-list">
                              {col.items.map((subItem, sIdx) => (
                                <li key={sIdx}>
                                  {typeof subItem === "object" ? (
                                    <Link
                                      to={subItem.path}
                                      className="mm-list-link"
                                      onClick={handleLinkClick}
                                    >
                                      {subItem.label}
                                    </Link>
                                  ) : (
                                    <a href="#" className="mm-list-link">
                                      {subItem}
                                    </a>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ),
                      )}
                    </div>
                    <div className="mm-footer-link-wrapper">
                      {typeof menuData[hoveredMenu].tabs[activeSubTab]
                        .footerLink === "object" ? (
                        <Link
                          to={
                            menuData[hoveredMenu].tabs[activeSubTab].footerLink
                              .path
                          }
                          className="mm-footer-link"
                          onClick={handleLinkClick}
                        >
                          {
                            menuData[hoveredMenu].tabs[activeSubTab].footerLink
                              .label
                          }
                        </Link>
                      ) : (
                        <a href="#" className="mm-footer-link">
                          {menuData[hoveredMenu].tabs[activeSubTab].footerLink}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {menuData[hoveredMenu].type === "product-complex" && (
                <div className="mm-product-layout">
                  {/* Hàng trên */}
                  <div className="mm-prod-row">
                    {menuData[hoveredMenu].topRow.map((col, idx) => (
                      <div key={idx} className="mm-prod-card">
                        <div className="mm-prod-img-wrapper">
                          <img src={col.image} alt={col.category} className="mm-prod-img" />
                        </div>
                        <div className="mm-prod-content">
                          <h4 className="mm-prod-category">{col.category}</h4>
                          <span className="mm-prod-desc">{col.desc}</span>
                          <ul className="mm-prod-list">
                            {col.items.map((it, i) => (
                              <li key={i} className="mm-prod-item">
                                <a href="#" className="mm-prod-link">
                                  {it}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Đường kẻ ngang phân cách */}
                  <div className="mm-prod-divider"></div>

                  {/* Hàng dưới */}
                  <div className="mm-prod-row">
                    {menuData[hoveredMenu].bottomRow.map((col, idx) => (
                      <div key={idx} className="mm-prod-card">
                        <div className="mm-prod-img-wrapper">
                          <img src={col.image} alt={col.category} className="mm-prod-img" />
                        </div>
                        <div className="mm-prod-content">
                          <h4 className="mm-prod-category">{col.category}</h4>
                          <span className="mm-prod-desc">{col.desc}</span>
                          <ul className="mm-prod-list">
                            {col.items.map((it, i) => (
                              <li key={i} className="mm-prod-item">
                                <a href="#" className="mm-prod-link">
                                  {it}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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

        {isOpenMobile && (
          <div className="mobile-menu-drawer">
            <div className="mobile-menu">
              {Object.keys(menuData)
                .concat(["Learning Center", "Events"])
                .map((item) => {
                  const hasSubMenu = !!menuData[item];
                  const isOpen = mobileActiveMenu === item;
                  return (
                    <div key={item} className="mobile-menu-item">
                      <div
                        className="mobile-menu-header"
                        onClick={() =>
                          hasSubMenu
                            ? setMobileActiveMenu(isOpen ? null : item)
                            : setIsOpenMobile(false)
                        }
                      >
                        <span>{item}</span>{" "}
                        {hasSubMenu && (
                          <span className={`arrow ${isOpen ? "open" : ""}`}>
                            <IoMdArrowDropdown />
                          </span>
                        )}
                      </div>
                      {hasSubMenu && isOpen && (
                        <div className="mobile-submenu">
                          {/* INDUSTRIES */}
                          {menuData[item].type === "sidebar" &&
                            menuData[item].tabs.map((tab, idx) => (
                              <div key={idx} className="mobile-submenu-item">
                                {tab.name}
                              </div>
                            ))}

                          {/* PRODUCTS */}
                          {menuData[item].type === "product-complex" &&
                            [...menuData[item].topRow, ...menuData[item].bottomRow].map(
                              (col, idx) => (
                                <div key={idx} className="mobile-submenu-item">
                                  {col.category}
                                </div>
                              ),
                            )}

                          {/* ECOSYSTEM */}
                          {menuData[item].type === "ecosystem-compact" &&
                            menuData[item].columns.map((col, idx) => (
                              <div key={idx} className="mobile-submenu-item">
                                {col.title}
                              </div>
                            ))}

                          {/* SIMPLE */}
                          {menuData[item].type === "simple" &&
                            menuData[item].columns.map((col, idx) => (
                              <Link
                                key={idx}
                                to={col.link || "#"}
                                className="mobile-submenu-item link"
                                onClick={handleLinkClick}
                              >
                                {col.title}
                              </Link>
                            ))}
                        </div>
                      )}

                    </div>
                  );
                })}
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
      {/* ĐÃ XÓA DIV SPACER */}
    </>
  );
};
export default Navigation;
