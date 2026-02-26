import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./industries_main_page.css";

const API_URL = import.meta.env.VITE_API_URL;

// --- HÀM HELPER TẠO SLUG ---
const toSlug = (str) => {
  if (!str) return "";
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/([^0-9a-z-\s])/g, "")
    .replace(/(\s+)/g, "-")
    .replace(/^-+/g, "")
    .replace(/-+$/g, "");
};

const IndustryMainPage = () => {
  const { slug } = useParams();

  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setError(false);

    fetch(`${API_URL}/api/industries/details/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Kết nối thất bại");
        return res.json();
      })
      .then((response) => {
        if (response.success && response.data) {
          setPageData(response.data);
        } else {
          setPageData(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi tải dữ liệu:", err);
        setError(true);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div
        className="ps-container-fluid"
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div className="ps-loading">Đang tải dữ liệu...</div>
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div
        className="ps-container-fluid"
        style={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <h2>Không tìm thấy nội dung</h2>
        <p>
          Dữ liệu cho mục "<strong>{slug}</strong>" chưa được cập nhật.
        </p>
        <Link
          to="/"
          style={{
            marginTop: "20px",
            color: "#0070d5",
            textDecoration: "none",
          }}
        >
          Quay về trang chủ
        </Link>
      </div>
    );
  }

  // [ĐÃ SỬA]: Bọc giá trị mặc định để chống sập trắng trang
  const hero = pageData?.hero || {};
  const sections = pageData?.sections || [];

  return (
    <div className="ps-container-fluid">
      {/* HERO SECTION */}
      <div className="ps-hero">
        <div className="ps-hero-bg">
          <img
            src={
              hero.bgImage ||
              "https://images.unsplash.com/photo-1558253193-4a154c1e7a4b?q=80&w=2070"
            }
            alt={hero.title || "DJI Enterprise"}
            className="ps-hero-img"
            onError={(e) => {
              e.target.src =
                "https://images.unsplash.com/photo-1558253193-4a154c1e7a4b?q=80&w=2070";
            }}
          />
          <div className="ps-hero-overlay"></div>
        </div>

        <div className="ps-hero-content">
          <h1 className="ps-hero-title">{hero.title || "Đang cập nhật"}</h1>
          <p className="ps-hero-subtitle">{hero.subtitle || ""}</p>
        </div>
      </div>

      {/* CONTENT SECTIONS */}
      <div className="ps-content-bg">
        <div className="ps-main-container">
          {sections.length > 0 &&
            sections.map((section) => (
              <div
                key={section.id}
                id={`section-${section.id}`}
                className="ps-section"
              >
                <div className="ps-section-header">
                  <h2 className="ps-section-title">{section.title}</h2>
                  <p className="ps-section-desc">{section.description}</p>
                </div>

                <div className="ps-section-body">
                  <h3 className="ps-app-heading">Ứng dụng cho</h3>

                  <div
                    className={`ps-grid ${section.items && section.items.length > 2 ? "ps-grid-3" : "ps-grid-2"}`}
                  >
                    {section.items && section.items.length > 0 ? (
                      section.items.map((item, idx) => {
                        // --- XỬ LÝ LINK THÔNG MINH ---
                        let finalSubSlug = item.slug;

                        // Dự phòng 1: Nếu không có slug, lấy từ link tĩnh
                        if (!finalSubSlug && item.path && item.path !== "#") {
                          finalSubSlug = item.path
                            .split("/")
                            .filter(Boolean)
                            .pop();
                        }

                        // Dự phòng 2: Tự tạo slug từ Tên, tránh lỗi chữ 'n'
                        if (!finalSubSlug || finalSubSlug === "n") {
                          finalSubSlug = toSlug(item.title);
                        }

                        const itemLink = `/industries/${slug}/${finalSubSlug}`;

                        return (
                          <Link
                            to={itemLink}
                            key={idx}
                            className="ps-card group"
                          >
                            <div className="ps-card-img-wrapper">
                              <img
                                src={
                                  item.image ||
                                  "https://via.placeholder.com/400x300?text=Chưa+có+ảnh"
                                }
                                alt={item.title}
                                className="ps-card-img"
                                onError={(e) => {
                                  e.target.src =
                                    "https://via.placeholder.com/400x300?text=Lỗi+ảnh";
                                }}
                              />
                            </div>
                            <div className="ps-card-body">
                              <h4 className="ps-card-title">{item.title}</h4>
                              <p className="ps-card-desc">{item.desc}</p>
                            </div>
                          </Link>
                        );
                      })
                    ) : (
                      <p style={{ color: "#666", fontStyle: "italic" }}>
                        Đang cập nhật danh sách ứng dụng...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}

          {sections.length === 0 && (
            <div style={{ padding: "80px", textAlign: "center" }}>
              <p style={{ fontSize: "18px", color: "#666" }}>
                Nội dung chi tiết đang được cập nhật.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IndustryMainPage;
