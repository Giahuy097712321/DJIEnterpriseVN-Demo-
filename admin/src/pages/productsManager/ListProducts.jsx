import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaBoxOpen,
  FaTags,
  FaTimes,
  FaSave,
  FaChevronDown,
  FaChevronRight,
  FaLayerGroup,
  FaCompressAlt,
  FaExpandAlt,
  FaMagic,
  FaCogs, // Icon cho trang Thông số kỹ thuật
  FaCopy,
  FaLink, // Icon cho trang Navbar
} from "react-icons/fa";
import "./ListProducts.css";

const API_URL = import.meta.env.VITE_API_URL;

// Component hiển thị icon danh mục (tự fallback về icon mặc định nếu ảnh lỗi)
const CategoryIcon = ({ image }) => {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
  }, [image]);

  const getImageUrl = (path) => {
    if (!path || path.trim() === "") return null;

    if (path.startsWith("http")) return path;

    const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;

    return `${baseUrl}${cleanPath}`;
  };

  const finalSrc = getImageUrl(image);

  if (finalSrc && !error) {
    return (
      <img
        src={finalSrc}
        alt=""
        className="cat-img-preview"
        onError={() => {
          console.error("Lỗi load ảnh:", finalSrc);
          setError(true);
        }}
      />
    );
  }

  return (
    <div className="cat-icon-placeholder">
      <FaLayerGroup />
    </div>
  );
};

export default function ListProducts() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // State quản lý UI
  const [collapsedSeries, setCollapsedSeries] = useState({});
  const [showSeriesSuggestions, setShowSeriesSuggestions] = useState(false);

  // State Danh mục (Cột trái) - Đã thêm description
  const [isEditingCat, setIsEditingCat] = useState(false);
  const [catFormData, setCatFormData] = useState({
    id: "",
    name: "",
    image: "",
    description: "",
    row: "top",
    order: 0,
  });

  const [previewError, setPreviewError] = useState(false);
  useEffect(() => {
    setPreviewError(false);
  }, [catFormData.image]);

  // Nút Hủy - Đã thêm description
  const handleCancelEdit = () => {
    setIsEditingCat(false);
    setCatFormData({
      id: "",
      name: "",
      image: "",
      description: "",
      row: "top",
      order: 0,
    });
  };

  // State Sản phẩm (Inline)
  const [activeAddFormCategoryId, setActiveAddFormCategoryId] = useState(null);
  const [activeEditItemId, setActiveEditItemId] = useState(null);
  const [itemFormData, setItemFormData] = useState({
    id: "",
    name: "",
    link: "",
    series: "",
    image: "",
    order: 0,
    comparison_only: false,
    show_compare_button: true,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/product-manager?includeComparisonOnly=true`);
      const result = await res.json();
      if (result.success) setData(result.data);
    } catch (err) {
      toast.error("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const existingSeries = [
    ...new Set(
      data
        .flatMap((cat) => (cat.items || []).map((item) => item.series?.trim()))
        .filter((s) => s && s !== ""),
    ),
  ].sort();

  // --- QUẢN LÝ DANH MỤC ---
  const handleEditCatClick = (cat) => {
    setIsEditingCat(true);
    setCatFormData({
      id: cat.id,
      name: cat.name,
      image: cat.image || "",
      description: cat.description || "", // Lấy mô tả từ data lên form
      row: cat.row || "top",
      order: cat.order || 0,
    });
    document
      .querySelector(".ind-panel-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catFormData.name) return toast.warning("Vui lòng nhập tên danh mục");
    try {
      const res = await fetch(`${API_URL}/api/product-manager/category/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catFormData),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message);
        setCatFormData({
          id: "",
          name: "",
          description: "",
          image: "",
          row: "top",
          order: 0,
        });
        setIsEditingCat(false);
        fetchData();
      } else {
        // HIỂN THỊ LỖI NẾU BACKEND TỪ CHỐI
        toast.error(
          result.message || "Lỗi từ Backend: Không thể lưu danh mục!",
        );
        console.error("Lỗi chi tiết từ server:", result);
      }
    } catch (err) {
      toast.error("Lỗi kết nối đến máy chủ API");
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Xóa danh mục này sẽ xóa toàn bộ sản phẩm bên trong?"))
      return;
    try {
      const res = await fetch(`${API_URL}/api/product-manager/category/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message);
        fetchData();
      } else {
        toast.error(result.message || "Không thể xóa danh mục");
      }
    } catch (err) {
      toast.error("Lỗi khi xóa");
    }
  };

  // --- QUẢN LÝ SẢN PHẨM ---
  const handleToggleAddForm = (catId) => {
    setActiveEditItemId(null);
    if (activeAddFormCategoryId === catId) setActiveAddFormCategoryId(null);
    else {
      setActiveAddFormCategoryId(catId);
      setItemFormData({
        id: "",
        name: "",
        link: "",
        series: "",
        image: "",
        order: 0,
        comparison_only: false,
        show_compare_button: true,
      });
    }
  };

  const handleEditItemClick = (catId, item) => {
    setActiveAddFormCategoryId(catId);
    setActiveEditItemId(item.id);
    setItemFormData({
      id: item.id,
      name: item.name,
      link: item.link || "",
      series: item.series || "",
      image: item.image || "",
      order: item.order || 0,
      comparison_only: item.comparison_only || false,
      show_compare_button: item.show_compare_button !== undefined ? item.show_compare_button : true,
    });
  };

  const handleSaveItem = async (catId) => {
    if (!itemFormData.name) return toast.warning("Vui lòng nhập tên sản phẩm");
    try {
      const res = await fetch(`${API_URL}/api/product-manager/item/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...itemFormData, categoryId: catId }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message);
        setActiveAddFormCategoryId(null);
        setActiveEditItemId(null);
        fetchData();
      } else {
        toast.error(result.message || "Lỗi từ Backend khi lưu sản phẩm");
      }
    } catch (err) {
      toast.error("Lỗi kết nối máy chủ");
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Xóa sản phẩm này?")) return;
    try {
      const res = await fetch(`${API_URL}/api/product-manager/item/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message);
        fetchData();
      } else {
        toast.error(result.message || "Không thể xóa sản phẩm");
      }
    } catch (err) {
      toast.error("Lỗi khi xóa");
    }
  };

  const handleDuplicateItem = async (catId, item) => {
    const confirmName = window.prompt(
      "Nhập tên cho sản phẩm nhân bản:",
      `Copy of ${item.name}`
    );
    if (confirmName === null) return; // người dùng bấm Cancel

    try {
      const res = await fetch(`${API_URL}/api/product-manager/item/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceId: item.id,
          name: confirmName.trim() || `Copy of ${item.name}`,
          categoryId: catId,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Nhân bản sản phẩm và thông số thành công!");
        fetchData();
      } else {
        toast.error(result.message || "Không thể nhân bản sản phẩm");
      }
    } catch (err) {
      toast.error("Lỗi khi nhân bản sản phẩm");
    }
  };

  // --- QUẢN LÝ SERIES ---
  const handleEditSeries = async (catId, oldSeriesName) => {
    if (oldSeriesName === "SẢN PHẨM LẺ (KHÔNG CÓ SERIES)")
      return toast.info("Không thể sửa nhóm mặc định này");

    const newName = window.prompt("Nhập tên mới cho Series:", oldSeriesName);
    if (newName === null || newName.trim() === "" || newName === oldSeriesName)
      return;

    const category = data.find((c) => c.id === catId);
    if (!category) return;

    const itemsToUpdate = category.items.filter(
      (i) => (i.series?.trim().toUpperCase() || "") === oldSeriesName,
    );
    if (itemsToUpdate.length === 0) return;

    setLoading(true);
    try {
      await Promise.all(
        itemsToUpdate.map((item) =>
          fetch(`${API_URL}/api/product-manager/item/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...item,
              series: newName,
              categoryId: catId,
            }),
          }),
        ),
      );
      toast.success("Đã đổi tên Series thành công!");
      fetchData();
    } catch (err) {
      toast.error("Lỗi khi cập nhật Series");
      setLoading(false);
    }
  };

  const handleDeleteSeries = async (catId, seriesName) => {
    if (seriesName === "SẢN PHẨM LẺ (KHÔNG CÓ SERIES)")
      return toast.info("Không thể xóa nhóm mặc định này");
    if (
      !window.confirm(
        `Xóa Series "${seriesName}"? Các sản phẩm sẽ trở thành sản phẩm lẻ.`,
      )
    )
      return;

    const category = data.find((c) => c.id === catId);
    const itemsToUpdate = category.items.filter(
      (i) => (i.series?.trim().toUpperCase() || "") === seriesName,
    );

    setLoading(true);
    try {
      await Promise.all(
        itemsToUpdate.map((item) =>
          fetch(`${API_URL}/api/product-manager/item/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...item, series: "", categoryId: catId }),
          }),
        ),
      );
      toast.success("Đã xóa Series thành công!");
      fetchData();
    } catch (err) {
      toast.error("Lỗi khi xóa Series");
      setLoading(false);
    }
  };

  // --- UI LOGIC ---
  const toggleSeries = (catId, seriesName) => {
    const key = `${catId}-${seriesName}`;
    setCollapsedSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAll = (shouldCollapse) => {
    const newState = {};
    data.forEach((cat) => {
      const seriesNames = [
        ...new Set(
          (cat.items || []).map(
            (i) => i.series?.toUpperCase() || "SẢN PHẨM LẺ (KHÔNG CÓ SERIES)",
          ),
        ),
      ];
      seriesNames.forEach((s) => (newState[`${cat.id}-${s}`] = shouldCollapse));
    });
    setCollapsedSeries(newState);
  };

  const groupItemsBySeries = (items) => {
    return items.reduce((groups, item) => {
      const s = item.series?.trim()
        ? item.series.toUpperCase()
        : "SẢN PHẨM LẺ (KHÔNG CÓ SERIES)";
      if (!groups[s]) groups[s] = [];
      groups[s].push(item);
      return groups;
    }, {});
  };

  return (
    <div className="ind-container">
      {/* CỘT TRÁI: PANEL ĐIỀU KHIỂN */}
      <div className="ind-panel-form">
        <div className="form-title">
          <span>{isEditingCat ? "SỬA DANH MỤC" : "THÊM DANH MỤC"}</span>
          {isEditingCat && (
            <button className="btn-cancel" onClick={handleCancelEdit}>
              Hủy
            </button>
          )}
        </div>
        <form onSubmit={handleSaveCategory}>
          <div className="form-group">
            <label className="form-label">Tên danh mục</label>
            <input
              className="form-control"
              value={catFormData.name}
              onChange={(e) =>
                setCatFormData({ ...catFormData, name: e.target.value })
              }
              placeholder="VD: Flycam, Phụ kiện..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mô tả ngắn</label>
            <input
              className="form-control"
              value={catFormData.description}
              onChange={(e) =>
                setCatFormData({ ...catFormData, description: e.target.value })
              }
              placeholder="VD: Công cụ bay cho công việc hàng ngày..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Link Ảnh Danh Mục</label>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {catFormData.image && !previewError && (
                <img
                  src={catFormData.image}
                  alt=""
                  style={{
                    width: "36px",
                    height: "36px",
                    objectFit: "contain",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                  }}
                  onError={() => setPreviewError(true)}
                />
              )}
              <input
                className="form-control"
                value={catFormData.image}
                onChange={(e) =>
                  setCatFormData({ ...catFormData, image: e.target.value })
                }
                placeholder="https://..."
                style={{ flex: 1 }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Hàng hiển thị</label>
            <select
              className="form-control"
              value={catFormData.row}
              onChange={(e) =>
                setCatFormData({ ...catFormData, row: e.target.value })
              }
            >
              <option value="top">TOP (Hàng trên)</option>
              <option value="bottom">BOTTOM (Hàng dưới)</option>
            </select>
          </div>
          <button
            type="submit"
            className="btn-primary"
            style={{ width: "100%" }}
          >
            <FaSave /> {isEditingCat ? "Cập Nhật Danh Mục" : "Lưu Danh Mục"}
          </button>
        </form>
        <div className="global-controls">
          <p className="control-label">Tiện ích quản lý:</p>
          <div className="control-buttons">
            <button className="btn-utility" onClick={() => toggleAll(false)}>
              <FaExpandAlt /> Mở hết
            </button>
            <button className="btn-utility" onClick={() => toggleAll(true)}>
              <FaCompressAlt /> Đóng hết
            </button>
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: DANH SÁCH */}
      <div className="ind-panel-list">
        {data.map((cat) => {
          const grouped = groupItemsBySeries(cat.items || []);
          const isFormOpen = activeAddFormCategoryId === cat.id;

          return (
            <div key={cat.id} className={`cat-card-wrapper level-0 ${cat.row}`}>
              <div className="cat-card-header">
                <div className="cat-header-left">
                  <CategoryIcon image={cat.image} />

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "2px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span className="cat-title">{cat.name}</span>
                      <span className={`badge-status ${cat.row}`}>
                        {cat.row.toUpperCase()}
                      </span>
                    </div>
                    {cat.description && (
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#64748b",
                          fontWeight: "400",
                        }}
                      >
                        {cat.description}
                      </span>
                    )}
                  </div>
                </div>

                <div className="cat-header-right">
                  <div className="cat-action-group">
                    <button
                      className="btn-sm"
                      onClick={() => handleEditCatClick(cat)}
                      title="Sửa danh mục"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn-sm btn-del"
                      onClick={() => handleDeleteCategory(cat.id)}
                      title="Xóa danh mục"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  <button
                    className={`btn-toggle-add ${isFormOpen ? "is-open" : ""}`}
                    onClick={() => handleToggleAddForm(cat.id)}
                  >
                    {isFormOpen ? <FaTimes /> : <FaPlus />}
                  </button>
                </div>
              </div>

              <div className="cat-card-body">
                {isFormOpen && (
                  <div className="modern-inline-form">
                    <div className="form-inner-header">
                      {activeEditItemId ? <FaEdit /> : <FaPlus />}{" "}
                      {activeEditItemId ? "SỬA SẢN PHẨM" : "THÊM SẢN PHẨM"}
                    </div>
                    <div className="form-grid-layout">
                      <div className="input-field">
                        <label>Tên sản phẩm</label>
                        <input
                          value={itemFormData.name}
                          onChange={(e) =>
                            setItemFormData({
                              ...itemFormData,
                              name: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="input-field series-input-container">
                        <label>Series</label>
                        <div className="combobox-wrapper">
                          <input
                            value={itemFormData.series}
                            onChange={(e) =>
                              setItemFormData({
                                ...itemFormData,
                                series: e.target.value,
                              })
                            }
                            onFocus={() => setShowSeriesSuggestions(true)}
                            onBlur={() =>
                              setTimeout(
                                () => setShowSeriesSuggestions(false),
                                200,
                              )
                            }
                            placeholder="Chọn hoặc nhập..."
                          />
                          <FaChevronDown
                            className={`combobox-icon ${
                              showSeriesSuggestions ? "open" : ""
                            }`}
                          />
                          {showSeriesSuggestions && (
                            <div className="series-dropdown">
                              {existingSeries
                                .filter((s) =>
                                  s
                                    .toLowerCase()
                                    .includes(
                                      itemFormData.series.toLowerCase(),
                                    ),
                                )
                                .map((s) => (
                                  <div
                                    key={s}
                                    className="dropdown-item"
                                    onClick={() =>
                                      setItemFormData({
                                        ...itemFormData,
                                        series: s,
                                      })
                                    }
                                  >
                                    {s}
                                  </div>
                                ))}
                              <div className="dropdown-create-hint">
                                Nhập tên mới để tạo Series
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="input-field">
                        <label>Đường dẫn</label>
                        <input
                          value={itemFormData.link}
                          onChange={(e) =>
                            setItemFormData({
                              ...itemFormData,
                              link: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="input-field">
                        <label>Link ảnh</label>
                        <input
                          value={itemFormData.image}
                          onChange={(e) =>
                            setItemFormData({
                              ...itemFormData,
                              image: e.target.value,
                            })
                          }
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                    <div className="comparison-only-row">
                      <label className="comparison-only-label">
                        <input
                          type="checkbox"
                          checked={itemFormData.comparison_only || false}
                          onChange={(e) =>
                            setItemFormData({
                              ...itemFormData,
                              comparison_only: e.target.checked,
                            })
                          }
                        />
                        Chỉ dùng để so sánh (không hiển thị trên menu sản phẩm)
                      </label>
                    </div>
                    <div className="comparison-only-row">
                      <label className="comparison-only-label">
                        <input
                          type="checkbox"
                          checked={itemFormData.show_compare_button !== false}
                          onChange={(e) =>
                            setItemFormData({
                              ...itemFormData,
                              show_compare_button: e.target.checked,
                            })
                          }
                        />
                        Hiển thị nút "So sánh" trên trang sản phẩm
                      </label>
                    </div>
                    <div className="form-footer-action">
                      <button
                        className="btn-save-item"
                        onClick={() => handleSaveItem(cat.id)}
                      >
                        <FaSave />{" "}
                        {activeEditItemId
                          ? "Cập Nhật Sản Phẩm"
                          : "Lưu Sản Phẩm"}
                      </button>
                    </div>
                  </div>
                )}

                {Object.keys(grouped).map((seriesName) => {
                  const key = `${cat.id}-${seriesName}`;
                  const isCollapsed = collapsedSeries[key];
                  return (
                    <div key={seriesName} className="series-block">
                      <div
                        className={`series-row-header ${
                          isCollapsed ? "collapsed" : ""
                        }`}
                        onClick={() => toggleSeries(cat.id, seriesName)}
                      >
                        <div className="series-info">
                          {isCollapsed ? <FaChevronRight /> : <FaChevronDown />}
                          <FaTags className="series-tag" />
                          <span className="series-text">{seriesName}</span>
                        </div>

                        <div className="series-actions-right">
                          <span className="count-label">
                            {grouped[seriesName].length} SP
                          </span>
                          <div
                            className="series-button-group"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              className="btn-series-action"
                              onClick={() =>
                                handleEditSeries(cat.id, seriesName)
                              }
                              title="Sửa Series"
                            >
                              <FaEdit />
                            </button>
                            <button
                              className="btn-series-action btn-series-del"
                              onClick={() =>
                                handleDeleteSeries(cat.id, seriesName)
                              }
                              title="Xóa Series"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      </div>
                      {!isCollapsed && (
                        <div className="items-container">
                          {grouped[seriesName].map((item) => (
                            <div key={item.id} className="item-row">
                              <div className="item-info">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="item-prod-img"
                                  />
                                ) : (
                                  <div className="item-prod-img placeholder">
                                    <FaBoxOpen />
                                  </div>
                                )}
                                <div className="item-details">
                                  <span className="item-name">
                                    {item.name}
                                    {item.comparison_only && (
                                      <span className="badge-comparison-only" title="Chỉ dùng để so sánh">SS</span>
                                    )}
                                  </span>
                                  <span className="item-link">{item.link}</span>
                                </div>
                              </div>
                              <div className="item-actions">
                                {/* --- NÚT THÔNG SỐ KỸ THUẬT --- */}
                                <button
                                  className="btn-icon-s"
                                  style={{
                                    color: "#0ea5e9",
                                    borderColor: "#0ea5e9",
                                    marginRight: "5px",
                                  }}
                                  title="Quản lý Thông số kỹ thuật"
                                  onClick={() =>
                                    navigate(`/admin/specs/${item.id}`)
                                  }
                                >
                                  <FaCogs />
                                </button>
                                {/* --- NÚT QUẢN LÝ NAVBAR --- */}
                                <button
                                  className="btn-icon-s"
                                  style={{
                                    color: "#f59e0b",
                                    borderColor: "#f59e0b",
                                    marginRight: "5px",
                                  }}
                                  title="Quản lý Navbar sản phẩm"
                                  onClick={() =>
                                    navigate(`/admin/navbar/${item.id}`)
                                  }
                                >
                                  <FaLink />
                                </button>
                                {/* --- NÚT THIẾT KẾ PAGE (ẩn nếu chỉ dùng để so sánh) --- */}
                                {!item.comparison_only && (
                                <button
                                  className="btn-icon-s"
                                  style={{
                                    color: "#8b5cf6",
                                    borderColor: "#8b5cf6",
                                    marginRight: "5px",
                                  }}
                                  title="Thiết kế Page chi tiết"
                                  onClick={() =>
                                    navigate(`/admin/builder/${item.id}`)
                                  }
                                >
                                  <FaMagic />
                                </button>
                                )}

                                <button
                                  className="btn-icon-s"
                                  style={{ color: "#16a34a", borderColor: "#16a34a" }}
                                  title="Nhân bản sản phẩm"
                                  onClick={() => handleDuplicateItem(cat.id, item)}
                                >
                                  <FaCopy />
                                </button>
                                <button
                                  className="btn-icon-s"
                                  onClick={() =>
                                    handleEditItemClick(cat.id, item)
                                  }
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  className="btn-icon-s btn-del"
                                  onClick={() => handleDeleteItem(item.id)}
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
