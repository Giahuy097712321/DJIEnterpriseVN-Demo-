import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaExchangeAlt,
  FaSearch,
  FaTimes,
  FaSave,
  FaCheckSquare,
  FaSquare,
  FaSyncAlt,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import "./ComparisonManager.css";

const API_URL = import.meta.env.VITE_API_URL || "";

export default function ComparisonManager() {
  const navigate = useNavigate();

  // Data
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // UI State
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [productSearch, setProductSearch] = useState("");

  // Comparable products for expanded product
  const [selectedComparableIds, setSelectedComparableIds] = useState([]);
  const [savingComparisons, setSavingComparisons] = useState(false);

  // ─── FETCH DATA ─────────────────────────────────────────────
  const fetchAllProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/product-comparisons/admin/all`);
      if (!res.ok) throw new Error("Lỗi tải sản phẩm");
      const data = await res.json();
      setAllProducts(data);
    } catch (err) {
      console.error("Lỗi tải sản phẩm:", err);
      toast.error("Không thể tải danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  // ─── EXPAND/COLLAPSE PRODUCT ────────────────────────────────
  const handleExpandProduct = async (productId) => {
    if (expandedProductId === productId) {
      setExpandedProductId(null);
      setSelectedComparableIds([]);
      setSearchTerm("");
      return;
    }

    setExpandedProductId(productId);
    setSearchTerm("");

    // Load current comparable products
    try {
      const res = await fetch(`${API_URL}/api/product-comparisons/admin/${productId}`);
      if (!res.ok) throw new Error("Lỗi tải");
      const data = await res.json();
      setSelectedComparableIds(data.map(p => p.id));
    } catch (err) {
      console.error("Lỗi tải sản phẩm so sánh:", err);
      setSelectedComparableIds([]);
    }
  };

  // ─── TOGGLE COMPARABLE PRODUCT ──────────────────────────────
  const toggleComparable = (productId) => {
    setSelectedComparableIds(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  // ─── SAVE COMPARABLE PRODUCTS ───────────────────────────────
  const handleSaveComparisons = async () => {
    if (!expandedProductId) return;

    setSavingComparisons(true);
    try {
      const res = await fetch(
        `${API_URL}/api/product-comparisons/admin/${expandedProductId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ comparable_ids: selectedComparableIds }),
        }
      );

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Lỗi lưu");
      }

      toast.success("Lưu thành công!");
      fetchAllProducts();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi lưu");
    } finally {
      setSavingComparisons(false);
    }
  };

  // ─── FILTER ─────────────────────────────────────────────────
  const filteredMainProducts = allProducts.filter(p => {
    const search = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(search) ||
      (p.series && p.series.toLowerCase().includes(search)) ||
      (p.category?.name && p.category.name.toLowerCase().includes(search))
    );
  });

  const filteredComparableProducts = allProducts
    .filter(p => p.id !== expandedProductId)
    .filter(p => {
      const search = searchTerm.toLowerCase();
      return (
        p.name.toLowerCase().includes(search) ||
        (p.series && p.series.toLowerCase().includes(search)) ||
        (p.category?.name && p.category.name.toLowerCase().includes(search))
      );
    });

  // Stats
  const productsWithComparisons = allProducts.filter(p => p.comparableCount > 0).length;

  // ─── RENDER ────────────────────────────────────────────────
  return (
    <div className="comparison-manager-container">
      {/* ═══ HEADER ═══ */}
      <div className="cm-header">
        <button className="cm-back-btn" onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <div>
          <h2 className="cm-title">
            <FaExchangeAlt className="cm-title-icon" />
            Quản Lý So Sánh Sản Phẩm
          </h2>
          <p className="cm-subtitle">
            Chọn sản phẩm rồi gán các sản phẩm có thể so sánh với nó
          </p>
        </div>
      </div>

      {/* ═══ STATS ═══ */}
      <div className="cm-stats">
        <div className="cm-stat-card">
          <FaExchangeAlt className="cm-stat-icon total" />
          <div className="cm-stat-info">
            <span className="cm-stat-value">{allProducts.length}</span>
            <span className="cm-stat-label">Tổng sản phẩm</span>
          </div>
        </div>
        <div className="cm-stat-card">
          <FaCheckSquare className="cm-stat-icon enabled" />
          <div className="cm-stat-info">
            <span className="cm-stat-value">{productsWithComparisons}</span>
            <span className="cm-stat-label">Có so sánh</span>
          </div>
        </div>
        <div className="cm-stat-card">
          <FaSquare className="cm-stat-icon disabled" />
          <div className="cm-stat-info">
            <span className="cm-stat-value">{allProducts.length - productsWithComparisons}</span>
            <span className="cm-stat-label">Chưa có so sánh</span>
          </div>
        </div>
      </div>

      {/* ═══ TOOLBAR ═══ */}
      <div className="cm-toolbar">
        <div className="cm-filters">
          <div className="cm-search-box">
            <FaSearch className="cm-search-icon" />
            <input
              type="text"
              placeholder="Tìm sản phẩm..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
            />
            {productSearch && (
              <button className="cm-clear-search" onClick={() => setProductSearch("")}>
                <FaTimes />
              </button>
            )}
          </div>
        </div>
        <button className="cm-btn-refresh" onClick={fetchAllProducts} title="Làm mới">
          <FaSyncAlt />
        </button>
      </div>

      {/* ═══ PRODUCT LIST ═══ */}
      <div className="cm-product-list-wrapper">
        {loading ? (
          <div className="cm-loading">
            <div className="cm-spinner" />
            <span>Đang tải...</span>
          </div>
        ) : filteredMainProducts.length === 0 ? (
          <div className="cm-empty">
            <FaExchangeAlt size={48} />
            <h3>Không tìm thấy sản phẩm</h3>
          </div>
        ) : (
          <div className="cm-product-cards">
            {filteredMainProducts.map((product) => (
              <div
                key={product.id}
                className={`cm-product-card ${expandedProductId === product.id ? "expanded" : ""}`}
              >
                {/* Product Header */}
                <div
                  className="cm-product-card-header"
                  onClick={() => handleExpandProduct(product.id)}
                >
                  <div className="cm-product-card-image">
                    {product.image ? (
                      <img
                        src={product.image.startsWith("http") ? product.image : `${API_URL}${product.image}`}
                        alt={product.name}
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                    ) : (
                      <FaExchangeAlt />
                    )}
                  </div>
                  <div className="cm-product-card-info">
                    <h4 className="cm-product-card-name">{product.name}</h4>
                    <span className="cm-product-card-meta">
                      {product.category?.name || "Không có danh mục"}
                      {product.comparableCount > 0 && (
                        <span className="cm-comparable-badge">
                          {product.comparableCount} sản phẩm so sánh
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="cm-expand-icon">
                    {expandedProductId === product.id ? <FaChevronUp /> : <FaChevronDown />}
                  </span>
                </div>

                {/* Expanded: Comparable Products Selection */}
                {expandedProductId === product.id && (
                  <div className="cm-comparable-body">
                    <div className="cm-comparable-header">
                      <p className="cm-comparable-desc">
                        Chọn sản phẩm có thể so sánh với <strong>{product.name}</strong>:
                      </p>
                    </div>

                    <div className="cm-comparable-toolbar">
                      <div className="cm-search-box">
                        <FaSearch className="cm-search-icon" />
                        <input
                          type="text"
                          placeholder="Tìm sản phẩm để so sánh..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                          <button className="cm-clear-search" onClick={() => setSearchTerm("")}>
                            <FaTimes />
                          </button>
                        )}
                      </div>
                      <button
                        className="cm-btn-save-products"
                        onClick={handleSaveComparisons}
                        disabled={savingComparisons}
                      >
                        <FaSave /> {savingComparisons ? "Đang lưu..." : "Lưu thay đổi"}
                      </button>
                    </div>

                    <div className="cm-products-grid">
                      {filteredComparableProducts.length === 0 ? (
                        <div className="cm-no-products">
                          {searchTerm ? "Không tìm thấy sản phẩm" : "Không có sản phẩm khả dụng"}
                        </div>
                      ) : (
                        filteredComparableProducts.map((cp) => {
                          const isSelected = selectedComparableIds.includes(cp.id);
                          return (
                            <div
                              key={cp.id}
                              className={`cm-product-item ${isSelected ? "selected" : ""}`}
                              onClick={() => toggleComparable(cp.id)}
                            >
                              <span className="cm-product-checkbox">
                                {isSelected ? <FaCheckSquare /> : <FaSquare />}
                              </span>
                              <div className="cm-product-image">
                                {cp.image ? (
                                  <img
                                    src={cp.image.startsWith("http") ? cp.image : `${API_URL}${cp.image}`}
                                    alt={cp.name}
                                    onError={(e) => { e.target.style.display = "none"; }}
                                  />
                                ) : (
                                  <FaExchangeAlt />
                                )}
                              </div>
                              <div className="cm-product-details">
                                <span className="cm-product-name">{cp.name}</span>
                                {cp.category && (
                                  <span className="cm-product-category">{cp.category.name}</span>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
