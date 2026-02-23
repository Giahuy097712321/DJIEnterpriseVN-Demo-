import React, { useState, useEffect } from "react";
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
        desc: "Đặt dữ liệu của bạn lên hàng đầu",
        link: "/support/data-security",
      },
      {
        title: "Yêu cầu dịch vụ",
        desc: "Bắt đầu hành trình dịch vụ",
        link: "/support/service-request",
      },
      {
        title: "DJI Care Enterprise",
        desc: "Bảo vệ đội bay toàn diện",
        link: "/support/care",
      },
    ],
  },
  "Tin tức": {
    type: "simple",
    columns: [
      {
        title: "Blog",
        desc: "Thông tin mới nhất về drone doanh nghiệp",
        link: "/blog",
      },
      {
        title: "Câu chuyện người dùng",
        desc: "Các nhà lãnh đạo ngành ứng dụng drone như thế nào",
      },
      {
        title: "Tin tức",
        desc: "Cập nhật xu hướng drone mới nhất",
        link: "/insights/news",
      },
      {
        title: "Bản đồ cứu hộ",
        desc: "Drone đã giúp cứu người trên khắp thế giới",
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

const Navigation = () => {
  const [menuData, setMenuData] = useState(INITIAL_MENU_DATA);
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const { lang, setLang } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const [productMap, setProductMap] = useState({});

  const navigate = useNavigate();

  // ĐÃ SỬA: Fetch kết hợp cả menu tĩnh và dữ liệu Sản phẩm ĐỘNG
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // Chạy song song 2 API để web load nhanh hơn
        const [navRes, prodRes] = await Promise.all([
          fetch(`${API_URL}/api/navigation`).catch(() => null),
          fetch(`${API_URL}/api/product-manager`).catch(() => null),
        ]);

        const navResult = navRes ? await navRes.json() : null;
        const prodResult = prodRes ? await prodRes.json() : null;

        setMenuData((prevData) => {
          const newData = { ...prevData };

          // 1. Cập nhật các menu tĩnh (Lĩnh vực, Hỗ trợ, Tin tức)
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
            // Lấy tạm sản phẩm nếu có
            newData["Sản phẩm"] =
              navResult.data.Products ||
              navResult.data["Sản phẩm"] ||
              prevData["Sản phẩm"];
          }

          // 2. Ghi đè riêng Menu "Sản phẩm" bằng Dữ liệu ĐỘNG từ DB
          if (prodResult && prodResult.success && prodResult.data) {
            const categories = prodResult.data;

            // Tự động phân loại hàng trên/hàng dưới dựa theo cột 'row'
            const topCategories = categories.filter((cat) => cat.row === "top");
            const bottomCategories = categories.filter(
              (cat) => cat.row === "bottom",
            );

            const mapCategory = (cat) => ({
              id: cat.id,
              category: cat.name,
              description: cat.description, // Gắn mô tả
              image: cat.image, // Gắn ảnh
              items: cat.items || [], // Gắn danh sách máy bay/phụ kiện con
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

  // Fetch toàn bộ sản phẩm để tạo map (Name -> ID) dùng khi menu thiếu ID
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

  // HÀM QUAN TRỌNG: Điều hướng theo ID số giống trang products.jsx
  const handleProductNavigate = (e, item) => {
    e.preventDefault();
    e.stopPropagation();

    if (!item) return;

    // Ưu tiên lấy trường .id (số nguyên) từ database
    let productId =
      typeof item === "object"
        ? item.id !== undefined
          ? item.id
          : item._id
        : undefined;
    const label = typeof item === "object" ? item.label || item.name : item;

    // Nếu không có ID, thử tìm trong map theo tên
    if (!productId && label) {
      const found = productMap[label] || productMap[label.trim()];
      if (found) productId = found.id;
    }

    // Kiểm tra ID hợp lệ (bao gồm cả số 0)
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
                      {item}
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
                                ? "/industries"
                                : "#"
                      }
                      className="nav-link"
                      style={{ color: "black" }}
                      onClick={handleLinkClick}
                    >
                      {item}
                    </Link>
                  )}
                </div>
              ))}
          </div>

          <div className="nav-buttons">
            <div
              className="lang-dropdown"
              onMouseEnter={() => setLangOpen(true)}
              onMouseLeave={() => setLangOpen(false)}
            >
              <button className="lang-btn">
                <MdLanguage size={20} />
                <span>{lang === "vi" ? "VN" : "EN"}</span>
              </button>

              {langOpen && (
                <div className="lang-menu">
                  <div
                    className={`lang-item ${lang === "vi" ? "active" : ""}`}
                    onClick={() => {
                      setLang("vi");
                      setLangOpen(false);
                    }}
                  >
                    Tiếng Việt
                  </div>
                  <div
                    className={`lang-item ${lang === "en" ? "active" : ""}`}
                    onClick={() => {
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
              Liên hệ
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
                      {tab.name}
                    </div>
                  ))}
                </div>
                <div className="mm-content-area">
                  <div className="mm-grid-5">
                    {menuData[hoveredMenu].tabs[activeSubTab]?.content?.map(
                      (col, idx) => (
                        <div key={idx}>
                          <h4 className="mm-column-title">{col.title}</h4>
                          <ul className="mm-list">
                            {col.items?.map((subItem, sIdx) => (
                              <li key={sIdx}>
                                <Link
                                  to={`/industries/${subItem.slug || ensureSlug(subItem.label || subItem.name || subItem)}`}
                                  className="mm-list-link"
                                  onClick={handleLinkClick}
                                >
                                  {typeof subItem === "object"
                                    ? subItem.label || subItem.name
                                    : subItem}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ),
                    )}
                  </div>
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
                                /* Tự động fix lỗi link ảnh aps giống trang Admin để luôn hiển thị */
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
                              {col.category || col.name}
                            </h4>

                            {/* HIỂN THỊ DESCRIPTION TỪ DB */}
                            {(col.description || col.desc) && (
                              <span className="mm-prod-desc">
                                {col.description || col.desc}
                              </span>
                            )}

                            <ul className="mm-prod-list">
                              {col.items?.map((item, iIdx) => {
                                const label =
                                  typeof item === "object"
                                    ? item.name || item.label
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
                          {col.title}
                        </h4>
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
    </nav>
  );
};

export default Navigation;
