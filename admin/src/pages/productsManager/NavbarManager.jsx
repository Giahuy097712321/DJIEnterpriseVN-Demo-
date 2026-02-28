import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaGripVertical,
  FaLink,
  FaExternalLinkAlt,
  FaBoxOpen,
  FaFlag,
  FaGlobe,
  FaBalanceScale,
} from "react-icons/fa";
import "./NavbarManager.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function NavbarManager() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [productName, setProductName] = useState("");
  const [navLinks, setNavLinks] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [comparisonGroups, setComparisonGroups] = useState([]);
  const [groupPreviewProducts, setGroupPreviewProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    link_type: "product",
    target_product_id: "",
    comparison_group_id: "",
    label_vi: "",
    label_en: "",
    url: "",
    button_style: "link",
    open_new_tab: false,
  });

  // Fetch product name
  useEffect(() => {
    if (!productId) return;
    fetch(`${API_URL}/api/products/items/${productId}`)
      .then((r) => r.json())
      .then((data) => setProductName(data.name || `Sản phẩm #${productId}`))
      .catch(() => setProductName(`Sản phẩm #${productId}`));
  }, [productId]);

  // Fetch nav links
  const fetchNavLinks = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/product-nav-links/${productId}`
      );
      const data = await res.json();
      setNavLinks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi tải nav links:", err);
      toast.error("Không thể tải danh sách link");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchNavLinks();
  }, [fetchNavLinks]);

  // Fetch all products for dropdown
  useEffect(() => {
    fetch(`${API_URL}/api/products/items`)
      .then((r) => r.json())
      .then((data) => {
        const filtered = (Array.isArray(data) ? data : []).filter(
          (p) => String(p.id) !== String(productId)
        );
        setAllProducts(filtered);
      })
      .catch(() => setAllProducts([]));
  }, [productId]);

  // Fetch comparison groups
  useEffect(() => {
    fetch(`${API_URL}/api/comparison-groups`)
      .then((r) => r.json())
      .then((data) => setComparisonGroups(Array.isArray(data) ? data : []))
      .catch(() => setComparisonGroups([]));
  }, []);

  // Fetch products in selected comparison group (for preview)
  useEffect(() => {
    if (!form.comparison_group_id) {
      setGroupPreviewProducts([]);
      return;
    }
    fetch(`${API_URL}/api/comparison-groups/${form.comparison_group_id}`)
      .then((r) => r.json())
      .then((data) => {
        const products = data?.products || [];
        setGroupPreviewProducts(products);
      })
      .catch(() => setGroupPreviewProducts([]));
  }, [form.comparison_group_id]);

  // Reset form
  const resetForm = () => {
    setForm({
      link_type: "product",
      target_product_id: "",
      comparison_group_id: "",
      label_vi: "",
      label_en: "",
      url: "",
      button_style: "link",
      open_new_tab: false,
    });
    setEditingId(null);
    setShowForm(false);
  };

  // Edit link
  const handleEdit = (link) => {
    setForm({
      link_type: link.link_type,
      target_product_id: link.target_product_id || "",
      comparison_group_id: link.comparison_group_id || "",
      label_vi: link.label_vi || "",
      label_en: link.label_en || "",
      url: link.url || "",
      button_style: link.button_style || "link",
      open_new_tab: link.open_new_tab || false,
    });
    setEditingId(link.id);
    setShowForm(true);
  };

  // Save link
  const handleSave = async () => {
    if (form.link_type === "product" && !form.target_product_id) {
      toast.warning("Vui lòng chọn sản phẩm!");
      return;
    }
    if (form.link_type === "custom" && !form.label_vi && !form.label_en) {
      toast.warning("Vui lòng nhập tên hiển thị!");
      return;
    }
    if (form.link_type === "comparison" && !form.comparison_group_id) {
      toast.warning("Vui lòng chọn nhóm so sánh!");
      return;
    }

    try {
      let res;
      if (editingId) {
        res = await fetch(
          `${API_URL}/api/product-nav-links/item/${editingId}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          }
        );
      } else {
        res = await fetch(
          `${API_URL}/api/product-nav-links/${productId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          }
        );
      }

      if (!res.ok) throw new Error("Lưu thất bại");
      toast.success(editingId ? "Cập nhật thành công!" : "Thêm link thành công!");
      resetForm();
      fetchNavLinks();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu link");
    }
  };

  // Delete link
  const handleDelete = async (id) => {
    if (!window.confirm("Xóa link này?")) return;
    try {
      const res = await fetch(
        `${API_URL}/api/product-nav-links/item/${id}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Xóa thất bại");
      toast.success("Đã xóa link!");
      fetchNavLinks();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi xóa");
    }
  };

  // Move link up/down
  const handleMove = async (index, direction) => {
    const newLinks = [...navLinks];
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= newLinks.length) return;

    [newLinks[index], newLinks[swapIdx]] = [newLinks[swapIdx], newLinks[index]];

    // Optimistic update
    setNavLinks(newLinks);

    try {
      const reorderData = newLinks.map((link, i) => ({ id: link.id, sort_order: i }));
      await fetch(`${API_URL}/api/product-nav-links/${productId}/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ links: reorderData }),
      });
    } catch (err) {
      console.error(err);
      toast.error("Lỗi cập nhật thứ tự");
      fetchNavLinks();
    }
  };

  // Auto-fill labels when selecting a product
  const handleProductSelect = (targetId) => {
    setForm((prev) => {
      const product = allProducts.find((p) => String(p.id) === String(targetId));
      return {
        ...prev,
        target_product_id: targetId,
        label_vi: product ? product.name : prev.label_vi,
        label_en: product ? product.name : prev.label_en,
      };
    });
  };

  return (
    <div className="navbar-mgr-container">
      {/* Header */}
      <div className="navbar-mgr-header">
        <button className="navbar-mgr-back" onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <div>
          <h2 className="navbar-mgr-title">Quản Lý Navbar Sản Phẩm</h2>
          <span className="navbar-mgr-subtitle">{productName}</span>
        </div>
      </div>

      <div className="navbar-mgr-content">
        {/* Left: Form */}
        <div className="navbar-mgr-form-panel">
          {/* Preview */}
          <div className="navbar-mgr-preview">
            <h4>Xem trước Navbar</h4>
            <div className="navbar-preview-bar">
              <span className="navbar-preview-name">{productName}</span>
              <div className="navbar-preview-links">
                {navLinks.map((link) => (
                  <span
                    key={link.id}
                    className={`navbar-preview-link ${link.button_style === "cta" ? "cta" : ""}`}
                  >
                    {link.label_en || link.label_vi}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Add button */}
          {!showForm && (
            <button
              className="navbar-mgr-btn-add"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
            >
              <FaPlus /> Thêm Link
            </button>
          )}

          {/* Form */}
          {showForm && (
            <div className="navbar-mgr-form-card">
              <div className="navbar-mgr-form-header">
                <span>{editingId ? "Sửa Link" : "Thêm Link Mới"}</span>
                <button className="navbar-mgr-btn-close" onClick={resetForm}>
                  <FaTimes />
                </button>
              </div>

              {/* Link Type */}
              <div className="navbar-mgr-field">
                <label>Loại Link</label>
                <div className="navbar-mgr-radio-group">
                  <label className={`navbar-mgr-radio ${form.link_type === "product" ? "active" : ""}`}>
                    <input
                      type="radio"
                      value="product"
                      checked={form.link_type === "product"}
                      onChange={(e) => setForm({ ...form, link_type: e.target.value })}
                    />
                    <FaBoxOpen /> Sản phẩm liên quan
                  </label>
                  <label className={`navbar-mgr-radio ${form.link_type === "comparison" ? "active" : ""}`}>
                    <input
                      type="radio"
                      value="comparison"
                      checked={form.link_type === "comparison"}
                      onChange={(e) => setForm({ ...form, link_type: e.target.value })}
                    />
                    <FaBalanceScale /> So sánh
                  </label>
                  <label className={`navbar-mgr-radio ${form.link_type === "custom" ? "active" : ""}`}>
                    <input
                      type="radio"
                      value="custom"
                      checked={form.link_type === "custom"}
                      onChange={(e) => setForm({ ...form, link_type: e.target.value })}
                    />
                    <FaLink /> Link tùy chỉnh
                  </label>
                </div>
              </div>

              {/* Product selector */}
              {form.link_type === "product" && (
                <div className="navbar-mgr-field">
                  <label>Chọn sản phẩm <span className="required">*</span></label>
                  <select
                    value={form.target_product_id}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="navbar-mgr-select"
                  >
                    <option value="">-- Chọn sản phẩm --</option>
                    {allProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Comparison group selector */}
              {form.link_type === "comparison" && (
                <div className="navbar-mgr-field">
                  <label>Chọn nhóm so sánh <span className="required">*</span></label>
                  <select
                    value={form.comparison_group_id}
                    onChange={(e) => {
                      const gId = e.target.value;
                      const group = comparisonGroups.find((g) => String(g.id) === String(gId));
                      setForm({
                        ...form,
                        comparison_group_id: gId,
                        label_vi: group ? `So sánh ${group.name}` : form.label_vi,
                        label_en: group ? `Compare ${group.name}` : form.label_en,
                      });
                    }}
                    className="navbar-mgr-select"
                  >
                    <option value="">-- Chọn nhóm so sánh --</option>
                    {comparisonGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                  {/* Preview products in selected group */}
                  {form.comparison_group_id && groupPreviewProducts.length > 0 && (
                    <div className="navbar-mgr-group-preview">
                      <span className="group-preview-label">Sản phẩm trong nhóm:</span>
                      <div className="group-preview-items">
                        {groupPreviewProducts.map((p) => (
                          <span key={p.id} className="group-preview-item">{p.name}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Custom URL */}
              {form.link_type === "custom" && (
                <div className="navbar-mgr-field">
                  <label>URL</label>
                  <input
                    type="text"
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    placeholder="https://... hoặc #section"
                    className="navbar-mgr-input"
                  />
                </div>
              )}

              {/* Labels */}
              <div className="navbar-mgr-field">
                <label><FaFlag className="lang-vi" /> Tên hiển thị (VI)</label>
                <input
                  type="text"
                  value={form.label_vi}
                  onChange={(e) => setForm({ ...form, label_vi: e.target.value })}
                  placeholder="VD: DJI Dock 3"
                  className="navbar-mgr-input"
                />
              </div>
              <div className="navbar-mgr-field">
                <label><FaGlobe className="lang-en" /> Tên hiển thị (EN)</label>
                <input
                  type="text"
                  value={form.label_en}
                  onChange={(e) => setForm({ ...form, label_en: e.target.value })}
                  placeholder="VD: DJI Dock 3"
                  className="navbar-mgr-input"
                />
              </div>

              {/* Button style */}
              <div className="navbar-mgr-field">
                <label>Kiểu hiển thị</label>
                <select
                  value={form.button_style}
                  onChange={(e) => setForm({ ...form, button_style: e.target.value })}
                  className="navbar-mgr-select"
                >
                  <option value="link">Link thường</option>
                  <option value="cta">Nút nổi bật (CTA)</option>
                </select>
              </div>

              {/* Open new tab */}
              <div className="navbar-mgr-field checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={form.open_new_tab}
                    onChange={(e) => setForm({ ...form, open_new_tab: e.target.checked })}
                  />
                  <FaExternalLinkAlt /> Mở trong tab mới
                </label>
              </div>

              <button className="navbar-mgr-btn-save" onClick={handleSave}>
                <FaSave /> {editingId ? "Cập Nhật" : "Thêm Link"}
              </button>
            </div>
          )}
        </div>

        {/* Right: List */}
        <div className="navbar-mgr-list-panel">
          <h3>Danh sách Link ({navLinks.length})</h3>

          {loading && <div className="navbar-mgr-loading">Đang tải...</div>}

          {!loading && navLinks.length === 0 && (
            <div className="navbar-mgr-empty">
              <FaLink size={40} />
              <p>Chưa có link nào. Thêm link để hiển thị trên navbar sản phẩm.</p>
            </div>
          )}

          {navLinks.map((link, idx) => (
            <div key={link.id} className="navbar-mgr-link-card">
              <div className="navbar-mgr-link-order">
                <button
                  className="navbar-mgr-btn-move"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  title="Di chuyển lên"
                >
                  ▲
                </button>
                <span>{idx + 1}</span>
                <button
                  className="navbar-mgr-btn-move"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === navLinks.length - 1}
                  title="Di chuyển xuống"
                >
                  ▼
                </button>
              </div>

              <div className="navbar-mgr-link-info">
                <div className="navbar-mgr-link-type">
                  {link.link_type === "product" && (
                    <span className="badge badge-product"><FaBoxOpen /> Sản phẩm</span>
                  )}
                  {link.link_type === "comparison" && (
                    <span className="badge badge-comparison"><FaBalanceScale /> So sánh</span>
                  )}
                  {link.link_type === "custom" && (
                    <span className="badge badge-custom"><FaLink /> Tùy chỉnh</span>
                  )}
                  {link.button_style === "cta" && (
                    <span className="badge badge-cta">CTA</span>
                  )}
                </div>
                <div className="navbar-mgr-link-labels">
                  <span className="navbar-mgr-link-label-vi">
                    <FaFlag className="lang-vi" /> {link.label_vi || "—"}
                  </span>
                  <span className="navbar-mgr-link-label-en">
                    <FaGlobe className="lang-en" /> {link.label_en || "—"}
                  </span>
                </div>
                {link.link_type === "product" && link.target_product && (
                  <span className="navbar-mgr-link-target">
                    → {link.target_product.name}
                  </span>
                )}
                {link.link_type === "comparison" && link.comparison_group && (
                  <span className="navbar-mgr-link-target">
                    → Nhóm: {link.comparison_group.name}
                  </span>
                )}
                {link.link_type === "custom" && link.url && (
                  <span className="navbar-mgr-link-url">{link.url}</span>
                )}
              </div>

              <div className="navbar-mgr-link-actions">
                <button
                  className="navbar-mgr-btn-icon"
                  onClick={() => handleEdit(link)}
                  title="Sửa"
                >
                  <FaEdit />
                </button>
                <button
                  className="navbar-mgr-btn-icon danger"
                  onClick={() => handleDelete(link.id)}
                  title="Xóa"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
