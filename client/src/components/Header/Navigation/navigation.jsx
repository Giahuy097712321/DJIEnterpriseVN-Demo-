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
        name: "Public Safety",
        footerLink: {
          label: "Learn more about Public Safety solutions >",
          path: "/industries/public-safety",
        },
        content: [
          {
            title: "Law Enforcement",
            items: [
              {
                label: "Situational Awareness",
                path: "/industries/public-safety/situational-awareness",
              },
              "First Response",
              "Collision Reconstruction",
            ],
          },
          {
            title: "Firefighting",
            items: ["Urban Fires", "Wildfires", "Additional Response"],
          },
          { title: "Emergency Response", items: ["Disaster Response"] },
          { title: "Search and Rescue", items: ["Search and Rescue"] },
          { title: "Private Security", items: ["Private Security"] },
        ],
      },
      {
        name: "Geospatial",
        footerLink: {
          label: "Learn more about Geospatial solutions >",
          path: "#",
        },
        content: [
          {
            title: "Surveying & Mapping",
            items: ["Land Surveying", "Urban Planning"],
          },
          { title: "AEC", items: ["Construction Monitoring"] },
        ],
      },
      {
        name: "Inspection",
        footerLink: {
          label: "Learn more about Inspection solutions >",
          path: "#",
        },
        content: [
          { title: "Energy", items: ["Powerline Inspection"] },
          { title: "Oil & Gas", items: ["Pipeline Inspection"] },
        ],
      },
    ],
  },
  Products: {
    type: "product-complex",
    topRow: [
      {
        category: "Drones",
        desc: "Aerial tools for your daily tasks",
        image:
          "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
        items: ["DJI Matrice 400", "Matrice 350 RTK", "DJI Matrice 4 Series"],
      },
      {
        category: "Payloads",
        desc: "Gather data from multiple angles",
        image:
          "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
        items: ["Zenmuse L2", "Zenmuse H30 Series", "Zenmuse H20N"],
      },
      {
        category: "Remote Operation",
        desc: "For Roads Less Traveled",
        image:
          "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
        items: ["DJI Dock 3", "DJI Dock 2"],
      },
    ],
    bottomRow: [
      {
        category: "Software",
        desc: "Create digital transformation",
        image:
          "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
        items: ["DJI FlightHub 2", "DJI Terra"],
      },
      {
        category: "Developer",
        desc: "Unleash enterprise potential",
        image:
          "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
        items: ["Cloud API", "Mobile SDK"],
      },
      {
        category: "Accessories",
        desc: "Expand your capabilities",
        image:
          "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
        items: ["DJI FlightHub 2 AIO"],
      },
    ],
  },
  Ecosystem: {
    type: "ecosystem-compact",
    columns: [
      {
        title: "Ecosystem Solution Catalogue",
        desc: "Learn DJI Ecosystem Solution to Expand Drone Application",
      },
      {
        title: "DJI Developer",
        desc: "Automate DJI Drones with Powerful Customization Tools",
      },
    ],
  },
  Support: {
    type: "simple",
    columns: [
      {
        title: "Data Security",
        desc: "Put Your Data First",
        link: "/support/data-security",
      },
      {
        title: "Service Request",
        desc: "Start your service journey",
        link: "/support/service-request",
      },
      {
        title: "DJI Care Enterprise",
        desc: "Comprehensive Fleet Protection",
        link: "/support/care",
      },
      { title: "UTC Training", desc: "UAS Training Center" },
    ],
  },
  Insights: {
    type: "simple",
    columns: [
      {
        title: "News",
        desc: "Stay informed with the latest Enterprise drone trends",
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
  const [language, setLanguage] = useState("EN");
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
                      className={`lang-item ${language === "EN" ? "active" : ""}`}
                      onClick={() => {
                        setLang("en");
                        setLanguage("EN");
                        setLangOpen(false);
                      }}
                    >
                      English
                    </div>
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
                  <div className="mm-prod-row">
                    {menuData[hoveredMenu].topRow.map((col, idx) => (
                      <div key={idx} className="mm-prod-card">
                        <div className="mm-prod-img-wrapper">
                          <img src={col.image} className="mm-prod-img" />
                        </div>
                        <div className="mm-prod-content">
                          <h4 className="mm-prod-category">{col.category}</h4>
                          <ul className="mm-prod-list">
                            {col.items.map((it, i) => (
                              <li key={i}>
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
                          {/* Render submenu logic */}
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
