import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdLanguage } from "react-icons/md";
import { useLanguage } from "../../../context/LanguageContext";
import LogoImg from "../../../assets/logo.png";
import "./navigation.css";

const API_URL = import.meta.env.VITE_API_URL;

const INITIAL_MENU_DATA = {
  "Lĩnh vực": { type: "sidebar", tabs: [] },
  "Sản phẩm": { type: "product-complex", topRow: [], bottomRow: [] },
  "Hỗ trợ": {
    type: "simple",
    columns: [
      {
        title: "Bảo mật dữ liệu",
        titleEn: "Data Security",
        desc: "Đặt dữ liệu của bạn lên hàng đầu",
        descEn: "Keep your data protected",
        link: "/support/data-security",
      },
      {
        title: "Yêu cầu dịch vụ",
        titleEn: "Service Request",
        desc: "Bắt đầu hành trình dịch vụ",
        descEn: "Start your service journey",
        link: "/support/service-request",
      },
      {
        title: "DJI Care Enterprise",
        titleEn: "DJI Care Enterprise",
        desc: "Bảo vệ đội bay toàn diện",
        descEn: "Comprehensive fleet protection",
        link: "/support/care",
      },
    ],
  },
  "Tin tức": {
    type: "simple",
    columns: [
      {
        title: "Blog",
        titleEn: "Blog",
        desc: "Thông tin mới nhất về drone doanh nghiệp",
        descEn: "Latest enterprise drone news",
        link: "/blog",
      },
      {
        title: "Câu chuyện người dùng",
        titleEn: "User Stories",
        desc: "Các nhà lãnh đạo ngành ứng dụng drone như thế nào",
        descEn: "How industry leaders use drones",
        link: "/insights/user-stories",
      },
      {
        title: "Tin tức",
        titleEn: "News",
        desc: "Cập nhật xu hướng drone mới nhất",
        descEn: "Updates on the latest drone trends",
        link: "/insights/news",
      },
      {
        title: "Bản đồ cứu hộ",
        titleEn: "Rescue Map",
        desc: "Drone đã giúp cứu người trên khắp thế giới",
        descEn: "How drones have aided rescues worldwide",
      },
    ],
  },
};

const ensureSlug = (name) => {
  if (!name) return "";
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/([^0-9a-z-\s])/g, "")
    .replace(/(\s+)/g, "-")
    .replace(/^-+/g, "")
    .replace(/-+$/g, "");
};

const MENU_STATIC_TRANSLATIONS = {
  "Lĩnh vực": { en: "Industries", vi: "Lĩnh vực" },
  "Sản phẩm": { en: "Products", vi: "Sản phẩm" },
  "Hỗ trợ": { en: "Support", vi: "Hỗ trợ" },
  "Tin tức": { en: "News", vi: "Tin tức" },
  "Hệ sinh thái": { en: "Ecosystem", vi: "Hệ sinh thái" },
  "Trung tâm đào tạo": { en: "Training Center", vi: "Trung tâm đào tạo" },
  "Sự kiện": { en: "Events", vi: "Sự kiện" },
};

const Navigation = () => {
  const [menuData, setMenuData] = useState(INITIAL_MENU_DATA);
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const { lang, setLang } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const closeTimeoutRef = useRef(null);
  const [productMap, setProductMap] = useState({});

  const navigate = useNavigate();

  const getMenuLabel = (item) => {
    const staticTrans = MENU_STATIC_TRANSLATIONS[item];
    if (staticTrans) return lang === "vi" ? staticTrans.vi : staticTrans.en;

    const entry = menuData[item];
    if (!entry) return item;

    if (lang === "vi")
      return entry.nameVi || entry.titleVi || entry.labelVi || item;
    return entry.nameEn || entry.titleEn || entry.labelEn || item;
  };

  const getLocalizedField = (
    obj,
    viKeys = [],
    enKeys = [],
    fallbackKeys = [],
  ) => {
    if (!obj) return "";
    if (typeof obj === "string") return obj;

    const tryKeys = (keys) => {
      for (const k of keys) {
        if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "")
          return obj[k];
      }
      return null;
    };

    if (lang === "vi") {
      return tryKeys(viKeys) || tryKeys(fallbackKeys) || tryKeys(enKeys) || "";
    }
    return tryKeys(enKeys) || tryKeys(fallbackKeys) || tryKeys(viKeys) || "";
  };

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [navRes, prodRes] = await Promise.all([
          fetch(`${API_URL}/api/navigation`).catch(() => null),
          fetch(`${API_URL}/api/product-manager`).catch(() => null),
        ]);

        const navResult = navRes ? await navRes.json() : null;
        const prodResult = prodRes ? await prodRes.json() : null;

        setMenuData((prevData) => {
          const newData = { ...prevData };

          if (navResult && navResult.success && navResult.data) {
            newData["Lĩnh vực"] =
              navResult.data.Industries ||
              navResult.data["Lĩnh vực"] ||
              prevData["Lĩnh vực"];
            newData["Hỗ trợ"] = {
              ...prevData["Hỗ trợ"],
              ...navResult.data.Support,
            };
            newData["Tin tức"] = {
              ...prevData["Tin tức"],
              ...navResult.data.Insights,
            };
            newData["Sản phẩm"] =
              navResult.data.Products ||
              navResult.data["Sản phẩm"] ||
              prevData["Sản phẩm"];
          }

          if (prodResult && prodResult.success && prodResult.data) {
            const categories = prodResult.data;

            const topCategories = categories.filter((cat) => cat.row === "top");
            const bottomCategories = categories.filter(
              (cat) => cat.row === "bottom",
            );

            const mapCategory = (cat) => ({
              id: cat.id,
              nameVi: cat.nameVi || cat.name || cat.category || "",
              nameEn: cat.nameEn || cat.name || cat.category || "",
              descriptionVi:
                cat.descriptionVi || cat.description || cat.desc || "",
              descriptionEn:
                cat.descriptionEn || cat.description || cat.desc || "",
              image: cat.image,
              items: cat.items || [],
            });

            newData["Sản phẩm"] = {
              type: "product-complex",
              topRow: topCategories.map(mapCategory),
              bottomRow: bottomCategories.map(mapCategory),
            };
          }

          return newData;
        });
      } catch (error) {
        console.error("Lỗi tải dữ liệu Navbar:", error);
      }
    };
    fetchAllData();
  }, []);

  useEffect(() => {
    const buildProductMap = async () => {
      try {
        const catRes = await fetch(`${API_URL}/api/products/categories`);
        const categories = await catRes.json();
        if (Array.isArray(categories)) {
          const promises = categories.map((cat) =>
            fetch(`${API_URL}/api/products/items?categoryId=${cat.id}`).then(
              (r) => r.json(),
            ),
          );
          const results = await Promise.all(promises);
          const map = {};
          results.flat().forEach((p) => {
            if (p && p.name) map[p.name] = { id: p.id, image: p.image };
          });
          setProductMap(map);
        }
      } catch (err) {
        console.warn("Lỗi build map sản phẩm:", err);
      }
    };
    buildProductMap();
  }, []);

  const handleLinkClick = () => {
    setHoveredMenu(null);
    setIsOpenMobile(false);
    setLangOpen(false);
  };

  useEffect(() => {
    const handleDocClick = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };

    document.addEventListener("mousedown", handleDocClick);
    return () => {
      document.removeEventListener("mousedown", handleDocClick);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const handleProductNavigate = (e, item) => {
    e.preventDefault();
    e.stopPropagation();

    if (!item) return;

    let productId =
      typeof item === "object"
        ? item.id !== undefined
          ? item.id
          : item._id
        : undefined;
    const label = typeof item === "object" ? item.label || item.name : item;

    if (!productId && label) {
      const found = productMap[label] || productMap[label.trim()];
      if (found) productId = found.id;
    }

    if (productId !== undefined && productId !== null && productId !== "") {
      handleLinkClick();
      navigate(`/product/${productId}`);
      window.scrollTo(0, 0);
    } else {
      if (item.link) {
        handleLinkClick();
        navigate(item.link);
      }
    }
  };

  return (
    <nav
      className="navbar"
      onMouseLeave={() => {
        setHoveredMenu(null);
        setLangOpen(false);
      }}
    >
      <div className="nav-container">
        <div className="nav-wrapper">
          <Link to="/" className="nav-logo" onClick={handleLinkClick}>
            <img src={LogoImg} alt="Logo" className="nav-logo-img" />
          </Link>

          <div className="nav-menu-desktop">
            {Object.keys(menuData)
              .concat(["Hệ sinh thái", "Trung tâm đào tạo", "Sự kiện"])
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
                  {item === "Trung tâm đào tạo" ? (
                    <a
                      href="https://uavtrainningcenter.vn/"
                      target="_blank"
                      rel="noreferrer"
                      className="nav-link"
                      style={{ color: "black" }}
                    >
                      {getMenuLabel(item)}
                    </a>
                  ) : (
                    <Link
                      to={
                        item === "Sản phẩm"
                          ? "/product"
                          : item === "Sự kiện"
                            ? "/events"
                            : item === "Hệ sinh thái"
                              ? "/ecosystem"
                              : menuData[item]?.type === "sidebar"
                                ? "#"
                                : "#"
                      }
                      className="nav-link"
                      style={{ color: "black" }}
                      onClick={(e) => {
                        if (menuData[item]?.type === "sidebar") {
                          e.preventDefault();
                        } else {
                          handleLinkClick();
                        }
                      }}
                    >
                      {getMenuLabel(item)}
                    </Link>
                  )}
                </div>
              ))}
          </div>

          <div className="nav-buttons">
            <div
              className="lang-dropdown"
              ref={langRef}
              onMouseEnter={() => {
                if (closeTimeoutRef.current) {
                  clearTimeout(closeTimeoutRef.current);
                  closeTimeoutRef.current = null;
                }
                setLangOpen(true);
              }}
              onMouseLeave={() => {
                if (closeTimeoutRef.current)
                  clearTimeout(closeTimeoutRef.current);
                closeTimeoutRef.current = setTimeout(
                  () => setLangOpen(false),
                  150,
                );
              }}
            >
              <button
                className="lang-btn"
                onClick={() => {
                  if (closeTimeoutRef.current) {
                    clearTimeout(closeTimeoutRef.current);
                    closeTimeoutRef.current = null;
                  }
                  setLangOpen((s) => !s);
                }}
              >
                <MdLanguage size={20} />
                <span>{lang === "vi" ? "VN" : "EN"}</span>
              </button>
              {langOpen && (
                <div className="lang-menu">
                  <div
                    className={`lang-item ${lang === "vi" ? "active" : ""}`}
                    onClick={() => {
                      if (closeTimeoutRef.current) {
                        clearTimeout(closeTimeoutRef.current);
                        closeTimeoutRef.current = null;
                      }
                      setLang("vi");
                      setLangOpen(false);
                    }}
                  >
                    Tiếng Việt
                  </div>
                  <div
                    className={`lang-item ${lang === "en" ? "active" : ""}`}
                    onClick={() => {
                      if (closeTimeoutRef.current) {
                        clearTimeout(closeTimeoutRef.current);
                        closeTimeoutRef.current = null;
                      }
                      setLang("en");
                      setLangOpen(false);
                    }}
                  >
                    English
                  </div>
                </div>
              )}
            </div>
            <Link
              to="/contact"
              className="btn-contact"
              onClick={handleLinkClick}
            >
              {lang === "vi" ? "Liên hệ" : "Contact"}
            </Link>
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
            {/* 1. Lĩnh vực (Sidebar) */}
            {menuData[hoveredMenu].type === "sidebar" && (
              <div className="mm-sidebar-layout">
                <div className="mm-sidebar">
                  {menuData[hoveredMenu].tabs?.map((tab, idx) => (
                    <div
                      key={idx}
                      onMouseEnter={() => setActiveSubTab(idx)}
                      className={`mm-tab-item ${activeSubTab === idx ? "active" : ""}`}
                    >
                      {getLocalizedField(
                        tab,
                        ["nameVi", "name_vi"],
                        ["nameEn", "name_en"],
                        ["name", "label"],
                      ) ||
                        tab.name ||
                        tab.label ||
                        ""}
                    </div>
                  ))}
                </div>

                {/* ĐÃ SỬA: Đóng gói toàn bộ logic render nội dung Lĩnh vực để nối đúng slug cha */}
                <div
                  className="mm-content-area"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: "300px",
                  }}
                >
                  {(() => {
                    const activeTabData =
                      menuData[hoveredMenu].tabs[activeSubTab];
                    if (!activeTabData) return null;

                    const tabName =
                      getLocalizedField(
                        activeTabData,
                        ["nameVi", "name_vi"],
                        ["nameEn", "name_en"],
                        ["name", "label"],
                      ) ||
                      activeTabData.name ||
                      activeTabData.label ||
                      "";

                    // Lấy slug của Ngành Cha (Ví dụ: an-ninh-cong-cong)
                    const parentSlug =
                      activeTabData.slug ||
                      activeTabData.slug_vi ||
                      activeTabData.slug_en ||
                      ensureSlug(tabName);

                    return (
                      <>
                        <div className="mm-grid-5">
                          {activeTabData.content?.map((col, idx) => (
                            <div key={idx}>
                              <h4 className="mm-column-title">
                                {getLocalizedField(
                                  col,
                                  ["titleVi", "title_vi"],
                                  ["titleEn", "title_en"],
                                  ["title", "name"],
                                ) ||
                                  col.title ||
                                  col.name}
                              </h4>
                              <ul className="mm-list">
                                {col.items?.map((subItem, sIdx) => {
                                  const subItemName =
                                    typeof subItem === "object"
                                      ? getLocalizedField(
                                          subItem,
                                          ["labelVi", "label_vi"],
                                          ["labelEn", "label_en"],
                                          ["label", "name", "title"],
                                        ) ||
                                        subItem.label ||
                                        subItem.name ||
                                        ""
                                      : subItem;

                                  // Lấy slug của ứng dụng con (Ví dụ: nhan-thuc-tinh-huong)
                                  const subItemSlug =
                                    (typeof subItem === "object"
                                      ? subItem.slug ||
                                        subItem.slug_vi ||
                                        subItem.slug_en
                                      : null) || ensureSlug(subItemName);

                                  return (
                                    <li key={sIdx}>
                                      {/* ĐÃ SỬA LỖI: Gắn thêm parentSlug vào URL để khớp với Route */}
                                      <Link
                                        to={`/industries/${parentSlug}/${subItemSlug}`}
                                        className="mm-list-link"
                                        onClick={handleLinkClick}
                                      >
                                        {subItemName}
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ))}
                        </div>

                        {/* Nút Tìm hiểu thêm */}
                        <div className="mm-explore-more">
                          <Link
                            to={`/industries/${parentSlug}`}
                            onClick={handleLinkClick}
                            className="explore-link"
                          >
                            {lang === "vi"
                              ? `Tìm hiểu thêm về ${tabName}`
                              : `Explore ${tabName}`}
                            <span className="explore-arrow">›</span>
                          </Link>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* 2. Sản phẩm */}
            {menuData[hoveredMenu].type === "product-complex" && (
              <div className="mm-product-layout">
                {[
                  menuData[hoveredMenu].topRow,
                  menuData[hoveredMenu].bottomRow,
                ].map((row, rIdx) => (
                  <React.Fragment key={rIdx}>
                    <div className="mm-prod-row">
                      {row?.map((col, idx) => (
                        <div key={idx} className="mm-prod-card">
                          <div className="mm-prod-img-wrapper">
                            {col.image && (
                              <img
                                src={col.image.replace(
                                  "dji-official-aps.djicdn.com",
                                  "dji-official-fe.djicdn.com",
                                )}
                                alt={col.name || col.category}
                                className="mm-prod-img"
                                onError={(e) =>
                                  (e.target.style.display = "none")
                                }
                              />
                            )}
                          </div>
                          <div className="mm-prod-content">
                            <h4 className="mm-prod-category">
                              {getLocalizedField(
                                col,
                                ["nameVi", "name_vi"],
                                ["nameEn", "name_en"],
                                ["name", "category"],
                              ) ||
                                col.category ||
                                col.name}
                            </h4>

                            {getLocalizedField(
                              col,
                              ["descriptionVi", "description_vi"],
                              ["descriptionEn", "description_en"],
                              ["description", "desc"],
                            ) && (
                              <span className="mm-prod-desc">
                                {getLocalizedField(
                                  col,
                                  ["descriptionVi", "description_vi"],
                                  ["descriptionEn", "description_en"],
                                  ["description", "desc"],
                                )}
                              </span>
                            )}

                            <ul className="mm-prod-list">
                              {col.items?.map((item, iIdx) => {
                                const label =
                                  typeof item === "object"
                                    ? lang === "vi"
                                      ? item.nameVi ||
                                        item.labelVi ||
                                        item.name ||
                                        item.label
                                      : item.nameEn ||
                                        item.labelEn ||
                                        item.name ||
                                        item.label
                                    : item;
                                return (
                                  <li key={iIdx} className="mm-prod-item">
                                    <div
                                      className="mm-prod-link-btn"
                                      onClick={(e) =>
                                        handleProductNavigate(e, item)
                                      }
                                    >
                                      <span>{label}</span>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                    {rIdx === 0 && <div className="mm-prod-divider"></div>}
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* 3. Simple Layout (Hỗ trợ, Tin tức) */}
            {menuData[hoveredMenu].type === "simple" && (
              <div className="mm-simple-container">
                <div className="mm-grid-4">
                  {menuData[hoveredMenu].columns?.map((col, idx) => (
                    <div key={idx} className="mm-simple-col">
                      <Link
                        to={col.link || "#"}
                        className="mm-simple-desc"
                        onClick={handleLinkClick}
                      >
                        <h4
                          className="mm-column-title"
                          style={{ marginBottom: "4px" }}
                        >
                          {getLocalizedField(
                            col,
                            ["titleVi", "title_vi"],
                            ["titleEn", "title_en"],
                            ["title", "name"],
                          ) ||
                            col.title ||
                            col.name}
                        </h4>
                        <span>
                          {getLocalizedField(
                            col,
                            ["descVi", "desc_vi"],
                            ["descEn", "desc_en"],
                            [
                              "desc",
                              "description",
                              "descriptionVi",
                              "descriptionEn",
                            ],
                          ) ||
                            col.desc ||
                            col.description}
                        </span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
