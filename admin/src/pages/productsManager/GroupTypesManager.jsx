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
  FaTags,
  FaCheck,
  FaSearch,
} from "react-icons/fa";
import "./GroupTypesManager.css";

const API_URL = ""; // Use relative path with Vite proxy

export default function GroupTypesManager() {
  const navigate = useNavigate();

  // Data
  const [groupTypes, setGroupTypes] = useState([]);
  const [allItemTypes, setAllItemTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  // UI State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedGroupTypeId, setSelectedGroupTypeId] = useState(null);
  const [selectedItemTypeIds, setSelectedItemTypeIds] = useState([]);
  const [savingItemTypes, setSavingItemTypes] = useState(false);
  const [searchItemTypes, setSearchItemTypes] = useState("");
  const [searchGroupTypes, setSearchGroupTypes] = useState("");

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
      const sortedArray = typesArray.sort((a, b) => a.group_type_id - b.group_type_id);
      setGroupTypes(sortedArray);
    } catch (err) {
      console.error("Lỗi tải loại nhóm:", err);
      toast.error("Không thể tải loại nhóm");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllItemTypes = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/item-types`);
      if (!res.ok) throw new Error("Lỗi tải item types");
      const data = await res.json();
      const sortedArray = (Array.isArray(data) ? data : []).sort((a, b) => a.spec_item_type_id - b.spec_item_type_id);
      setAllItemTypes(sortedArray);
    } catch (err) {
      console.error("Lỗi tải loại thông số:", err);
    }
  }, []);

  useEffect(() => {
    fetchGroupTypes();
    fetchAllItemTypes();
  }, [fetchGroupTypes, fetchAllItemTypes]);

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

    if (!formData.group_title_vi.trim() && !formData.group_title_en.trim()) {
      toast.warning("Vui lòng nhập tên nhóm (Tiếng Việt hoặc Tiếng Anh)!");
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
        let errorMessage = "Lỗi lưu";
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorData.error || "Lỗi lưu";
        } catch {
          errorMessage = `Lỗi ${res.status}: ${res.statusText}`;
        }
        throw new Error(errorMessage);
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
        let errorMessage = "Lỗi xóa";
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorData.error || "Lỗi xóa";
        } catch {
          errorMessage = `Lỗi ${res.status}: ${res.statusText}`;
        }
        throw new Error(errorMessage);
      }

      toast.success("Xóa thành công!");
      fetchGroupTypes();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi xóa");
    }
  };

  // ─── ITEM TYPES MANAGEMENT ──────────────────────────────────
  const handleSelectGroupType = (groupType) => {
    if (selectedGroupTypeId === groupType.group_type_id) {
      // Toggle off
      setSelectedGroupTypeId(null);
      setSelectedItemTypeIds([]);
      return;
    }
    setSelectedGroupTypeId(groupType.group_type_id);
    // Get current item type IDs from the group type's item_types
    const currentIds = (groupType.item_types || []).map(
      (it) => it.spec_item_type_id
    );
    setSelectedItemTypeIds(currentIds);
  };

  const toggleItemType = (itemTypeId) => {
    setSelectedItemTypeIds((prev) =>
      prev.includes(itemTypeId)
        ? prev.filter((id) => id !== itemTypeId)
        : [...prev, itemTypeId]
    );
  };

  const handleSaveItemTypes = async () => {
    if (!selectedGroupTypeId) return;

    setSavingItemTypes(true);
    try {
      const res = await fetch(
        `${API_URL}/api/group-types/${selectedGroupTypeId}/item-types`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ item_type_ids: selectedItemTypeIds }),
        }
      );

      if (!res.ok) {
        let errorMessage = "Lỗi lưu";
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorData.error || "Lỗi lưu";
        } catch {
          errorMessage = `Lỗi ${res.status}: ${res.statusText}`;
        }
        throw new Error(errorMessage);
      }

      toast.success("Cập nhật thông số thành công!");
      fetchGroupTypes();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Lỗi khi lưu thông số");
    } finally {
      setSavingItemTypes(false);
    }
  };

  // Helper: get selected group type object
  const selectedGroupType = groupTypes.find(
    (gt) => gt.group_type_id === selectedGroupTypeId
  );

  // Helper: filter item types by search
  const filteredItemTypes = allItemTypes.filter((it) => {
    const searchLower = searchItemTypes.toLowerCase();
    return (
      (it.spec_title_vi && it.spec_title_vi.toLowerCase().includes(searchLower)) ||
      (it.spec_title_en && it.spec_title_en.toLowerCase().includes(searchLower))
    );
  });

  // Helper: filter group types by search
  const filteredGroupTypes = groupTypes.filter((gt) => {
    const searchLower = searchGroupTypes.toLowerCase();
    return (
      (gt.group_title_vi && gt.group_title_vi.toLowerCase().includes(searchLower)) ||
      (gt.group_title_en && gt.group_title_en.toLowerCase().includes(searchLower))
    );
  });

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
          {!loading && groupTypes.length > 0 && (
            <div className="gt-search-box">
              <FaSearch className="gt-search-icon" />
              <input
                type="text"
                placeholder="Tìm kiếm loại nhóm..."
                value={searchGroupTypes}
                onChange={(e) => setSearchGroupTypes(e.target.value)}
                className="gt-search-input"
              />
              {searchGroupTypes && (
                <span className="gt-search-result">
                  {filteredGroupTypes.length} / {groupTypes.length}
                </span>
              )}
            </div>
          )}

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
          ) : filteredGroupTypes.length === 0 ? (
            <div className="gt-empty">
              <FaSearch size={48} />
              <h3>Không tìm thấy kết quả</h3>
              <p>Hãy thử tìm kiếm với từ khóa khác.</p>
            </div>
          ) : (
            <>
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
                    <th style={{ width: "100px" }}>Thông số</th>
                    <th style={{ width: "80px" }}>Thứ tự</th>
                    <th style={{ width: "100px" }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGroupTypes.map((gt, idx) => (
                    <React.Fragment key={gt.group_type_id}>
                      <tr
                        className={
                          selectedGroupTypeId === gt.group_type_id
                            ? "gt-row-selected"
                            : ""
                        }
                      >
                        <td className="gt-td-id">{gt.group_type_id}</td>
                        <td className="gt-td-title">{gt.group_title_vi || "—"}</td>
                        <td className="gt-td-title en">
                          {gt.group_title_en || "—"}
                        </td>
                        <td className="gt-td-item-count">
                          <button
                            className={`gt-btn-items ${
                              selectedGroupTypeId === gt.group_type_id
                                ? "active"
                                : ""
                            }`}
                            onClick={() => handleSelectGroupType(gt)}
                            title="Quản lý thông số"
                          >
                            <FaTags />
                            <span>{(gt.item_types || []).length}</span>
                          </button>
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

                      {/* Item Types Panel - appears below selected group */}
                      {selectedGroupTypeId === gt.group_type_id && (
                        <tr className="gt-row-item-types">
                          <td colSpan="6">
                            <div className="gt-item-types-panel-inline">
                              <div className="gt-itp-header">
                                <div className="gt-itp-title">
                                  <FaTags />
                                  <span>
                                    Thông số của nhóm:{" "}
                                    <strong>{gt.group_title_vi || ""}</strong>
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  className="gt-itp-search"
                                  placeholder="Tìm kiếm thông số..."
                                  value={searchItemTypes}
                                  onChange={(e) => setSearchItemTypes(e.target.value)}
                                />
                                <div className="gt-itp-actions">
                                  <button
                                    className="gt-btn-save-items"
                                    onClick={handleSaveItemTypes}
                                    disabled={savingItemTypes}
                                  >
                                    <FaSave />{" "}
                                    {savingItemTypes ? "Đang lưu..." : "Lưu thông số"}
                                  </button>
                                  <button
                                    className="gt-btn-close-items"
                                    onClick={() => {
                                      setSelectedGroupTypeId(null);
                                      setSelectedItemTypeIds([]);
                                      setSearchItemTypes("");
                                    }}
                                  >
                                    <FaTimes />
                                  </button>
                                </div>
                              </div>
                              <div className="gt-itp-body">
                                {allItemTypes.length === 0 ? (
                                  <p className="gt-itp-empty">
                                    Chưa có loại thông số nào. Hãy tạo trong "Quản Lý Loại
                                    Thông Số" trước.
                                  </p>
                                ) : filteredItemTypes.length === 0 ? (
                                  <p className="gt-itp-empty">
                                    {searchItemTypes ? "Không tìm thấy loại thông số" : "Chưa có loại thông số nào"}
                                  </p>
                                ) : (
                                  <div className="gt-itp-grid">
                                    {filteredItemTypes.map((it) => {
                                      const isSelected = selectedItemTypeIds.includes(
                                        it.spec_item_type_id
                                      );
                                      return (
                                        <div
                                          key={it.spec_item_type_id}
                                          className={`gt-itp-chip ${
                                            isSelected ? "selected" : ""
                                          }`}
                                          onClick={() =>
                                            toggleItemType(it.spec_item_type_id)
                                          }
                                        >
                                          <span className="gt-itp-chip-check">
                                            {isSelected ? <FaCheck /> : null}
                                          </span>
                                          <div className="gt-itp-chip-text">
                                            <span className="gt-itp-chip-vi">
                                              {it.spec_title_vi}
                                            </span>
                                            {it.spec_title_en && (
                                              <span className="gt-itp-chip-en">
                                                {it.spec_title_en}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
