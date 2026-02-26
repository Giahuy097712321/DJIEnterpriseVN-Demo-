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
  FaPlus,
  FaTrash,
  FaEdit,
  FaLayerGroup,
} from "react-icons/fa";
import "./ComparisonManager.css";

const API_URL = import.meta.env.VITE_API_URL || "";

export default function ComparisonManager() {
  const navigate = useNavigate();

  // Data
  const [groups, setGroups] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Group form
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupForm, setGroupForm] = useState({ name: "", description: "", parent_product_id: "" });

  // Expanded group for product assignment
  const [expandedGroupId, setExpandedGroupId] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [saving, setSaving] = useState(false);

  // ─── FETCH DATA ─────────────────────────────────────────────
  const fetchGroups = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/comparison-groups`);
      if (!res.ok) throw new Error("Error");
      const data = await res.json();
      setGroups(data);
    } catch (err) {
      console.error("Error fetching groups:", err);
      toast.error("Không thể tải nhóm so sánh");
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/product-manager?includeComparisonOnly=true`);
      if (!res.ok) throw new Error("Error");
      const data = await res.json();
      // Flatten categories -> items
      const items = [];
      (data.data || []).forEach((cat) => {
        (cat.items || []).forEach((item) => {
          items.push({ ...item, category: { id: cat.id, name: cat.name } });
        });
      });
      setAllProducts(items);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchGroups(), fetchProducts()]).finally(() => setLoading(false));
  }, [fetchGroups, fetchProducts]);

  // ─── GROUP CRUD ─────────────────────────────────────────────
  const handleCreateGroup = () => {
    setEditingGroup(null);
    setGroupForm({ name: "", description: "", parent_product_id: "" });
    setShowGroupForm(true);
  };

  const handleEditGroup = (group) => {
    setEditingGroup(group);
    setGroupForm({
      name: group.name,
      description: group.description || "",
      parent_product_id: group.parent_product_id || "",
    });
    setShowGroupForm(true);
  };

  const handleSaveGroup = async () => {
    if (!groupForm.name.trim()) {
      toast.error("Tên nhóm là bắt buộc");
      return;
    }

    try {
      const url = editingGroup
        ? `${API_URL}/api/comparison-groups/${editingGroup.id}`
        : `${API_URL}/api/comparison-groups`;
      const method = editingGroup ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(groupForm),
      });

      if (!res.ok) throw new Error("Error");
      toast.success(editingGroup ? "Đã cập nhật nhóm!" : "Đã tạo nhóm mới!");
      setShowGroupForm(false);
      setEditingGroup(null);
      setGroupForm({ name: "", description: "", parent_product_id: "" });
      fetchGroups();
    } catch (err) {
      toast.error("Lỗi khi lưu nhóm");
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm("Xóa nhóm này? Sản phẩm sẽ được gỡ khỏi nhóm.")) return;

    try {
      const res = await fetch(`${API_URL}/api/comparison-groups/${groupId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Error");
      toast.success("Đã xóa nhóm!");
      if (expandedGroupId === groupId) {
        setExpandedGroupId(null);
        setSelectedProductIds([]);
      }
      fetchGroups();
    } catch (err) {
      toast.error("Lỗi khi xóa nhóm");
    }
  };

  // ─── EXPAND GROUP / PRODUCT ASSIGNMENT ──────────────────────
  const handleExpandGroup = (groupId) => {
    if (expandedGroupId === groupId) {
      setExpandedGroupId(null);
      setSelectedProductIds([]);
      setProductSearch("");
      return;
    }

    setExpandedGroupId(groupId);
    setProductSearch("");

    // Load current products in this group
    const group = groups.find((g) => g.id === groupId);
    if (group && group.products) {
      setSelectedProductIds(group.products.map((p) => p.id));
    } else {
      setSelectedProductIds([]);
    }
  };

  const toggleProduct = (productId) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSaveProducts = async () => {
    if (!expandedGroupId) return;

    setSaving(true);
    try {
      const res = await fetch(
        `${API_URL}/api/comparison-groups/${expandedGroupId}/products`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_ids: selectedProductIds }),
        }
      );

      if (!res.ok) throw new Error("Error");
      toast.success("Lưu thành công!");
      fetchGroups();
    } catch (err) {
      toast.error("Lỗi khi lưu");
    } finally {
      setSaving(false);
    }
  };

  // ─── FILTER PRODUCTS ────────────────────────────────────────
  const filteredProducts = allProducts.filter((p) => {
    const search = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(search) ||
      (p.series && p.series.toLowerCase().includes(search)) ||
      (p.category?.name && p.category.name.toLowerCase().includes(search))
    );
  });

  // Stats
  const totalProducts = groups.reduce(
    (sum, g) => sum + (g.products?.length || 0),
    0
  );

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
            Quản Lý Nhóm So Sánh
          </h2>
          <p className="cm-subtitle">
            Tạo nhóm so sánh và gán sản phẩm vào từng nhóm — các sản phẩm trong
            cùng nhóm có thể so sánh với nhau
          </p>
        </div>
      </div>

      {/* ═══ STATS ═══ */}
      <div className="cm-stats">
        <div className="cm-stat-card">
          <FaLayerGroup className="cm-stat-icon total" />
          <div className="cm-stat-info">
            <span className="cm-stat-value">{groups.length}</span>
            <span className="cm-stat-label">Nhóm so sánh</span>
          </div>
        </div>
        <div className="cm-stat-card">
          <FaExchangeAlt className="cm-stat-icon enabled" />
          <div className="cm-stat-info">
            <span className="cm-stat-value">{totalProducts}</span>
            <span className="cm-stat-label">Sản phẩm đã gán</span>
          </div>
        </div>
        <div className="cm-stat-card">
          <FaSquare className="cm-stat-icon disabled" />
          <div className="cm-stat-info">
            <span className="cm-stat-value">{allProducts.length}</span>
            <span className="cm-stat-label">Tổng sản phẩm</span>
          </div>
        </div>
      </div>

      {/* ═══ TOOLBAR ═══ */}
      <div className="cm-toolbar">
        <button className="cm-btn-create" onClick={handleCreateGroup}>
          <FaPlus /> Tạo nhóm mới
        </button>
        <button
          className="cm-btn-refresh"
          onClick={() => {
            setLoading(true);
            Promise.all([fetchGroups(), fetchProducts()]).finally(() =>
              setLoading(false)
            );
          }}
          title="Làm mới"
        >
          <FaSyncAlt />
        </button>
      </div>

      {/* ═══ GROUP FORM (Modal-style) ═══ */}
      {showGroupForm && (
        <div className="cm-group-form-overlay">
          <div className="cm-group-form">
            <h3>{editingGroup ? "Sửa nhóm" : "Tạo nhóm mới"}</h3>
            <div className="cm-form-field">
              <label>Tên nhóm *</label>
              <input
                type="text"
                value={groupForm.name}
                onChange={(e) =>
                  setGroupForm({ ...groupForm, name: e.target.value })
                }
                placeholder="VD: Small Enterprise Drones, Matrice Series..."
                autoFocus
              />
            </div>
            <div className="cm-form-field">
              <label>Mô tả</label>
              <textarea
                value={groupForm.description}
                onChange={(e) =>
                  setGroupForm({ ...groupForm, description: e.target.value })
                }
                placeholder="Mô tả nhóm so sánh..."
                rows={3}
              />
            </div>
            <div className="cm-form-field">
              <label>Sản phẩm cha (Series)</label>
              <select
                value={groupForm.parent_product_id}
                onChange={(e) =>
                  setGroupForm({ ...groupForm, parent_product_id: e.target.value ? Number(e.target.value) : "" })
                }
              >
                <option value="">— Không có (nhóm độc lập) —</option>
                {allProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.series ? `(${p.series})` : ""}
                  </option>
                ))}
              </select>
              <small className="cm-form-hint">
                Chọn sản phẩm cha (VD: Matrice 4 Series). Khi ấn "So sánh" ở trang sản phẩm cha → hiện ra các sản phẩm con trong nhóm này.
              </small>
            </div>
            <div className="cm-form-actions">
              <button
                className="cm-btn-cancel"
                onClick={() => {
                  setShowGroupForm(false);
                  setEditingGroup(null);
                }}
              >
                Hủy
              </button>
              <button className="cm-btn-save" onClick={handleSaveGroup}>
                <FaSave /> {editingGroup ? "Cập nhật" : "Tạo nhóm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ GROUP LIST ═══ */}
      <div className="cm-groups-list">
        {loading ? (
          <div className="cm-loading">
            <div className="cm-spinner" />
            <span>Đang tải...</span>
          </div>
        ) : groups.length === 0 ? (
          <div className="cm-empty">
            <FaLayerGroup size={48} />
            <h3>Chưa có nhóm so sánh</h3>
            <p>Tạo nhóm mới để bắt đầu gán sản phẩm</p>
          </div>
        ) : (
          groups.map((group) => (
            <div
              key={group.id}
              className={`cm-group-card ${
                expandedGroupId === group.id ? "expanded" : ""
              }`}
            >
              {/* Group Header */}
              <div className="cm-group-card-header">
                <div
                  className="cm-group-card-info"
                  onClick={() => handleExpandGroup(group.id)}
                >
                  <div className="cm-group-icon">
                    <FaLayerGroup />
                  </div>
                  <div>
                    <h4 className="cm-group-name">{group.name}</h4>
                    <span className="cm-group-meta">
                      {group.products?.length || 0} sản phẩm
                      {group.parentProduct && (
                        <> • Cha: <strong>{group.parentProduct.name}</strong></>
                      )}
                      {group.description && ` • ${group.description}`}
                    </span>
                  </div>
                </div>
                <div className="cm-group-actions">
                  <button
                    className="cm-btn-icon edit"
                    onClick={() => handleEditGroup(group)}
                    title="Sửa nhóm"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="cm-btn-icon delete"
                    onClick={() => handleDeleteGroup(group.id)}
                    title="Xóa nhóm"
                  >
                    <FaTrash />
                  </button>
                  <button
                    className="cm-btn-icon expand"
                    onClick={() => handleExpandGroup(group.id)}
                  >
                    {expandedGroupId === group.id ? (
                      <FaChevronUp />
                    ) : (
                      <FaChevronDown />
                    )}
                  </button>
                </div>
              </div>

              {/* Products preview (collapsed) */}
              {expandedGroupId !== group.id && group.products?.length > 0 && (
                <div className="cm-group-preview">
                  {group.products.slice(0, 6).map((p) => (
                    <div key={p.id} className="cm-preview-item">
                      {p.image ? (
                        <img
                          src={
                            p.image.startsWith("http")
                              ? p.image
                              : `${API_URL}${p.image}`
                          }
                          alt={p.name}
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <FaExchangeAlt />
                      )}
                      <span>{p.name}</span>
                    </div>
                  ))}
                  {group.products.length > 6 && (
                    <div className="cm-preview-more">
                      +{group.products.length - 6} thêm
                    </div>
                  )}
                </div>
              )}

              {/* Expanded: Product assignment */}
              {expandedGroupId === group.id && (
                <div className="cm-group-body">
                  <div className="cm-group-body-toolbar">
                    <div className="cm-search-box">
                      <FaSearch className="cm-search-icon" />
                      <input
                        type="text"
                        placeholder="Tìm sản phẩm..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                      />
                      {productSearch && (
                        <button
                          className="cm-clear-search"
                          onClick={() => setProductSearch("")}
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                    <div className="cm-group-body-actions">
                      <span className="cm-selected-count">
                        {selectedProductIds.length} sản phẩm được chọn
                      </span>
                      <button
                        className="cm-btn-save-products"
                        onClick={handleSaveProducts}
                        disabled={saving}
                      >
                        <FaSave /> {saving ? "Đang lưu..." : "Lưu"}
                      </button>
                    </div>
                  </div>

                  <div className="cm-products-grid">
                    {filteredProducts.length === 0 ? (
                      <div className="cm-no-products">
                        Không tìm thấy sản phẩm
                      </div>
                    ) : (
                      filteredProducts.map((p) => {
                        const isSelected = selectedProductIds.includes(p.id);
                        const isInOtherGroup =
                          p.comparison_group_id &&
                          p.comparison_group_id !== expandedGroupId;
                        const otherGroup = isInOtherGroup
                          ? groups.find((g) => g.id === p.comparison_group_id)
                          : null;

                        return (
                          <div
                            key={p.id}
                            className={`cm-product-item ${
                              isSelected ? "selected" : ""
                            } ${isInOtherGroup ? "in-other-group" : ""}`}
                            onClick={() => toggleProduct(p.id)}
                          >
                            <span className="cm-product-checkbox">
                              {isSelected ? (
                                <FaCheckSquare />
                              ) : (
                                <FaSquare />
                              )}
                            </span>
                            <div className="cm-product-image">
                              {p.image ? (
                                <img
                                  src={
                                    p.image.startsWith("http")
                                      ? p.image
                                      : `${API_URL}${p.image}`
                                  }
                                  alt={p.name}
                                  onError={(e) => {
                                    e.target.style.display = "none";
                                  }}
                                />
                              ) : (
                                <FaExchangeAlt />
                              )}
                            </div>
                            <div className="cm-product-details">
                              <span className="cm-product-name">{p.name}</span>
                              {p.category && (
                                <span className="cm-product-category">
                                  {p.category.name}
                                </span>
                              )}
                              {isInOtherGroup && otherGroup && (
                                <span className="cm-product-other-group">
                                  Đang ở: {otherGroup.name}
                                </span>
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
          ))
        )}
      </div>
    </div>
  );
}

