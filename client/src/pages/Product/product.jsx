import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom"; // Đảm bảo đã import Link
import { useLanguage } from "../../context/LanguageContext";
import { useComparison } from "../../context/ComparisonContext";
import "./product.css";

export default function Product() {
  const { lang } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const { selectedProducts, addToComparison, removeFromComparison } =
    useComparison();

  // Đường dẫn API
  const API_URL = "http://localhost:5000/api/products";

  // 1. Lấy danh sách Danh mục
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();
        setCategories(data);
        if (data.length > 0) setActiveCategory(data[0].id);
      } catch (error) {
        console.error("Lỗi khi tải danh mục:", error);
      }
    };
    fetchCategories();
  }, []);

  // 2. Lấy danh sách Sản phẩm
  useEffect(() => {
    if (!activeCategory) return;
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${API_URL}/items?categoryId=${activeCategory}`,
        );
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error("Lỗi khi tải sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [activeCategory]);

  return (
    <div className="product-page">
      <div className="product-container">
        {/* --- SIDEBAR --- */}
          <aside className="sidebar">
            <ul>
              {categories.map((cat) => {
                const nameVi = cat.nameVi || cat.name || cat.category || "";
                const nameEn = cat.nameEn || cat.name || cat.category || "";
                let label;
                if (nameVi && nameEn && nameVi !== nameEn) {
                  label = lang === "vi" ? `${nameVi} (${nameEn})` : `${nameEn} (${nameVi})`;
                } else {
                  label = lang === "vi" ? (nameVi || nameEn) : (nameEn || nameVi);
                }

                return (
                  <li
                    key={cat.id}
                    className={activeCategory === cat.id ? "active" : ""}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {label}
                  </li>
                );
              })}
            </ul>
          </aside>

        {/* --- CONTENT --- */}
        <main className="product-content">
          <div className="comparison-link">
            <Link to="/comparison" className="btn btn-comparison">
              {lang === "vi" ? "So sánh sản phẩm" : "Compare products"}
            </Link>
          </div>
          {loading ? (
            <div
              style={{ textAlign: "center", padding: "40px", color: "#666" }}
            >
              {lang === "vi" ? "Đang tải dữ liệu..." : "Loading..."}
            </div>
          ) : (
            <div className="product-grid">
              {products.length > 0 ? (
                products.map((item) => (
                  <div className="product-card" key={item.id}>
                    {/* Bọc ảnh bằng Link để khi bấm vào ảnh cũng sang trang chi tiết */}
                    <Link
                      to={`/product/${item.id}`}
                      className="card-image-wrapper"
                    >
                      <img
                        src={
                          item.image && item.image !== ""
                            ? item.image
                            : "https://via.placeholder.com/300?text=No+Image"
                        }
                        alt={item.name}
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/300?text=Error";
                        }}
                      />
                    </Link>

                    <h3>
                      {/* Bấm vào tên sản phẩm cũng sang trang chi tiết */}
                      <Link
                        to={`/product/${item.id}`}
                        style={{ textDecoration: "none", color: "inherit" }}
                      >
                        {item.name}
                      </Link>
                    </h3>

                    <p>{item.series || "Thông tin đang cập nhật..."}</p>

                    <div className="actions">
                      <div className="action-buttons">
                        {/* --- [SỬA ĐOẠN NÀY] --- */}
                        {/* Luôn hiển thị nút Xem chi tiết dẫn đến trang ProductDetail */}
                        <Link
                          to={`/product/${item.id}`}
                          className="btn btn-primary"
                          style={{
                            textDecoration: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {lang === "vi" ? "Xem chi tiết" : "View details"}
                        </Link>
                        {/* ----------------------- */}

                        <button
                          className={`btn btn-outline-black ${selectedProducts.find((p) => p.id === item.id) ? "selected" : ""}`}
                          onClick={() => {
                            const isSelected = selectedProducts.find(
                              (p) => p.id === item.id,
                            );
                            if (isSelected) {
                              removeFromComparison(item.id);
                            } else {
                              addToComparison(item);
                            }
                          }}
                        >
                          {selectedProducts.find((p) => p.id === item.id)
                            ? (lang === "vi" ? "Đã chọn" : "Selected")
                            : (lang === "vi" ? "So sánh" : "Compare")}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
                  ) : (
                <div
                  style={{
                    gridColumn: "1 / -1",
                    textAlign: "center",
                    padding: "40px",
                    color: "#666",
                  }}
                >
                  <p>{lang === "vi" ? "Chưa có sản phẩm nào trong danh mục này." : "No products in this category yet."}</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
