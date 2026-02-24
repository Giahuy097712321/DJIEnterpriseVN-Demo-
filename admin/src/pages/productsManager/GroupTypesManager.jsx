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
  FaLayerGroup,
} from "react-icons/fa";
import "./GroupTypesManager.css";

const API_URL = ""; // Use relative path with Vite proxy

export default function GroupTypesManager() {
  const navigate = useNavigate();

  // Data
  const [groupTypes, setGroupTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  // UI State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    group_title_vi: "",
    group_title_en: "",
    sort_order: 0,
  });

  // ─── FETCH DATA ─────────────────────────────────────────────
  const fetchGroupTypes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/group-types`);
      if (!res.ok) throw new Error("Lỗi tải dữ liệu");

      const data = await res.json();
      const typesArray = Array.isArray(data) ? data : [];
      setGroupTypes(typesArray);
    } catch (err) {
      console.error("Lỗi tải loại nhóm:", err);
      toast.error("Không thể tải loại nhóm");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroupTypes();
  }, [fetchGroupTypes]);

  // ─── FORM HANDLERS ──────────────────────────────────────────
  const resetForm = () => {
    setFormData({ group_title_vi: "", group_title_en: "", sort_order: 0 });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (groupType) => {
    setEditingId(groupType.group_type_id);
    setFormData({
      group_title_vi: groupType.group_title_vi || "",
      group_title_en: groupType.group_title_en || "",
      sort_order: groupType.sort_order || 0,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.group_title_vi.trim()) {
      toast.warning("Tên nhóm (Tiếng Việt) là bắt buộc!");
      return;
    }

    try {
      const payload = {
        group_title_vi: formData.group_title_vi.trim(),
        group_title_en: formData.group_title_en.trim() || null,
        sort_order: parseInt(formData.sort_order) || 0,
      };

      let res;
      if (editingId) {
        res = await fetch(`${API_URL}/api/group-types/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/api/group-types`, {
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
      fetchGroupTypes();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi lưu");
    }
  };

  const handleDelete = async (groupTypeId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa loại nhóm này?")) return;

    try {
      const res = await fetch(`${API_URL}/api/group-types/${groupTypeId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Lỗi xóa");
      }

      toast.success("Xóa thành công!");
      fetchGroupTypes();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi xóa");
    }
  };

  // ─── RENDER ────────────────────────────────────────────────
  return (
    <div className="group-types-container">
      {/* ═══ HEADER ═══ */}
      <div className="group-types-header">
        <button className="gt-back-btn" onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <div>
          <h2 className="gt-title">Quản Lý Loại Nhóm Thông Số</h2>
          <p className="gt-subtitle">Tổng số: {groupTypes.length} loại nhóm</p>
        </div>
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <div className="group-types-content">
        {/* Left Panel - Form */}
        <div className="gt-form-panel">
          {!showForm ? (
            <button
              className="gt-btn-add"
              onClick={() => setShowForm(true)}
            >
              <FaPlus /> Thêm Loại Nhóm
            </button>
          ) : (
            <form className="gt-form-card" onSubmit={handleSave}>
              <div className="gt-form-header">
                <span>{editingId ? "SỬA LOẠI NHÓM" : "THÊM LOẠI NHÓM MỚI"}</span>
                <button
                  type="button"
                  className="gt-btn-close"
                  onClick={resetForm}
                >
                  <FaTimes />
                </button>
              </div>

              <div className="gt-input-row">
                <label>
                  <FaFlag className="lang-icon vi" /> Tên (Tiếng Việt)
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={formData.group_title_vi}
                  onChange={(e) =>
                    setFormData({ ...formData, group_title_vi: e.target.value })
                  }
                  placeholder="VD: Phi cơ"
                  autoFocus
                />
              </div>

              <div className="gt-input-row">
                <label>
                  <FaGlobe className="lang-icon en" /> Tên (Tiếng Anh)
                </label>
                <input
                  type="text"
                  value={formData.group_title_en}
                  onChange={(e) =>
                    setFormData({ ...formData, group_title_en: e.target.value })
                  }
                  placeholder="VD: Aircraft"
                />
              </div>

              <div className="gt-input-row">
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

              <button type="submit" className="gt-btn-save">
                <FaSave /> {editingId ? "Cập Nhật" : "Lưu"}
              </button>
            </form>
          )}
        </div>

        {/* Right Panel - List */}
        <div className="gt-list-panel">
          {loading ? (
            <div className="gt-loading">
              <div className="gt-spinner" />
              <span>Đang tải...</span>
            </div>
          ) : groupTypes.length === 0 ? (
            <div className="gt-empty">
              <FaLayerGroup size={48} />
              <h3>Chưa có loại nhóm nào</h3>
              <p>Bấm "Thêm Loại Nhóm" ở cột trái để tạo.</p>
            </div>
          ) : (
            <div className="gt-table-wrapper">
              <table className="gt-table">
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
                  {groupTypes.map((gt, idx) => (
                    <tr key={gt.group_type_id}>
                      <td className="gt-td-id">{gt.group_type_id}</td>
                      <td className="gt-td-title">{gt.group_title_vi}</td>
                      <td className="gt-td-title en">
                        {gt.group_title_en || "—"}
                      </td>
                      <td className="gt-td-order">{gt.sort_order}</td>
                      <td className="gt-td-actions">
                        <button
                          className="gt-btn-icon-sm"
                          onClick={() => handleEdit(gt)}
                          title="Sửa"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="gt-btn-icon-sm danger"
                          onClick={() => handleDelete(gt.group_type_id)}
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
