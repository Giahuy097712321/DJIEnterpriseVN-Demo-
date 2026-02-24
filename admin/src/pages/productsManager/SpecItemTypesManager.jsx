import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaFlag,
  FaGlobe,
  FaList,
  FaTags,
} from "react-icons/fa";
import "./SpecItemTypesManager.css";

const API_URL = ""; // Use relative path with Vite proxy

export default function SpecItemTypesManager() {
  const navigate = useNavigate();

  // Data
  const [itemTypes, setItemTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  // UI State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    spec_title_vi: "",
    spec_title_en: "",
    sort_order: 0,
  });

  // ─── FETCH DATA ─────────────────────────────────────────────
  const fetchItemTypes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/item-types`);
      if (!res.ok) throw new Error("Lỗi tải dữ liệu");

      const data = await res.json();
      const typesArray = Array.isArray(data) ? data : [];
      const sortedArray = typesArray.sort((a, b) => a.spec_item_type_id - b.spec_item_type_id);
      setItemTypes(sortedArray);
    } catch (err) {
      console.error("Lỗi tải loại thông số:", err);
      toast.error("Không thể tải loại thông số");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItemTypes();
  }, [fetchItemTypes]);

  // ─── FORM HANDLERS ──────────────────────────────────────────
  const resetForm = () => {
    setFormData({ spec_title_vi: "", spec_title_en: "", sort_order: 0 });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (itemType) => {
    setEditingId(itemType.spec_item_type_id);
    setFormData({
      spec_title_vi: itemType.spec_title_vi || "",
      spec_title_en: itemType.spec_title_en || "",
      sort_order: itemType.sort_order || 0,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.spec_title_vi.trim()) {
      toast.warning("Tên thông số (Tiếng Việt) là bắt buộc!");
      return;
    }

    try {
      const payload = {
        spec_title_vi: formData.spec_title_vi.trim(),
        spec_title_en: formData.spec_title_en.trim() || null,
        sort_order: parseInt(formData.sort_order) || 0,
      };

      let res;
      if (editingId) {
        res = await fetch(`${API_URL}/api/item-types/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/api/item-types`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Lỗi lưu");
      }

      toast.success(editingId ? "Cập nhật thành công!" : "Thêm thành công!");
      resetForm();
      fetchItemTypes();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi lưu");
    }
  };

  const handleDelete = async (itemTypeId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa loại thông số này?")) return;

    try {
      const res = await fetch(`${API_URL}/api/item-types/${itemTypeId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Lỗi xóa");
      }

      toast.success("Xóa thành công!");
      fetchItemTypes();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi xóa");
    }
  };

  // ─── RENDER ────────────────────────────────────────────────
  return (
    <div className="sit-container">
      {/* ═══ HEADER ═══ */}
      <div className="sit-header">
        <button className="sit-back-btn" onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <div>
          <h2 className="sit-title">Quản Lý Loại Thông Số</h2>
          <p className="sit-subtitle">Tổng số: {itemTypes.length} loại thông số</p>
        </div>
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <div className="sit-content">
        {/* Left Panel - Form */}
        <div className="sit-form-panel">
          {!showForm ? (
            <button
              className="sit-btn-add"
              onClick={() => setShowForm(true)}
            >
              <FaPlus /> Thêm Loại Thông Số
            </button>
          ) : (
            <form className="sit-form-card" onSubmit={handleSave}>
              <div className="sit-form-header">
                <span>{editingId ? "SỬA LOẠI THÔNG SỐ" : "THÊM LOẠI THÔNG SỐ MỚI"}</span>
                <button
                  type="button"
                  className="sit-btn-close"
                  onClick={resetForm}
                >
                  <FaTimes />
                </button>
              </div>

              <div className="sit-input-row">
                <label>
                  <FaFlag className="lang-icon vi" /> Tên (Tiếng Việt)
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={formData.spec_title_vi}
                  onChange={(e) =>
                    setFormData({ ...formData, spec_title_vi: e.target.value })
                  }
                  placeholder="VD: Độ phân giải camera"
                  autoFocus
                />
              </div>

              <div className="sit-input-row">
                <label>
                  <FaGlobe className="lang-icon en" /> Tên (Tiếng Anh)
                </label>
                <input
                  type="text"
                  value={formData.spec_title_en}
                  onChange={(e) =>
                    setFormData({ ...formData, spec_title_en: e.target.value })
                  }
                  placeholder="VD: Camera Resolution"
                />
              </div>

              <div className="sit-input-row">
                <label>Thứ tự</label>
                <input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) =>
                    setFormData({ ...formData, sort_order: e.target.value })
                  }
                  min="0"
                  style={{ width: "100px" }}
                />
              </div>

              <button type="submit" className="sit-btn-save">
                <FaSave /> {editingId ? "Cập Nhật" : "Lưu"}
              </button>
            </form>
          )}
        </div>

        {/* Right Panel - List */}
        <div className="sit-list-panel">
          {loading ? (
            <div className="sit-loading">
              <div className="sit-spinner" />
              <span>Đang tải...</span>
            </div>
          ) : itemTypes.length === 0 ? (
            <div className="sit-empty">
              <FaTags size={48} />
              <h3>Chưa có loại thông số nào</h3>
              <p>Bấm "Thêm Loại Thông Số" ở cột trái để tạo.</p>
            </div>
          ) : (
            <div className="sit-table-wrapper">
              <table className="sit-table">
                <thead>
                  <tr>
                    <th style={{ width: "40px" }}>ID</th>
                    <th>
                      <FaFlag className="lang-icon vi" /> Tên (VI)
                    </th>
                    <th>
                      <FaGlobe className="lang-icon en" /> Tên (EN)
                    </th>
                    <th style={{ width: "80px" }}>Thứ tự</th>
                    <th style={{ width: "100px" }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {itemTypes.map((it, idx) => (
                    <tr key={it.spec_item_type_id}>
                      <td className="sit-td-id">{it.spec_item_type_id}</td>
                      <td className="sit-td-title">{it.spec_title_vi}</td>
                      <td className="sit-td-title en">
                        {it.spec_title_en || "—"}
                      </td>
                      <td className="sit-td-order">{it.sort_order}</td>
                      <td className="sit-td-actions">
                        <button
                          className="sit-btn-icon-sm"
                          onClick={() => handleEdit(it)}
                          title="Sửa"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="sit-btn-icon-sm danger"
                          onClick={() => handleDelete(it.spec_item_type_id)}
                          title="Xóa"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
