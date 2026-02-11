import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaBoxOpen,
  FaTimes,
  FaSave,
  FaChevronDown,
  FaChevronRight,
  FaLayerGroup,
  FaCompressAlt,
  FaExpandAlt,
  FaImage,
} from "react-icons/fa";
import "./ListProducts.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function ListProducts() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // State quản lý đóng/mở Series: { "catID-seriesName": true/false }
  const [collapsedSeries, setCollapsedSeries] = useState({});

  // State Danh mục (Cột trái)
  const [isEditingCat, setIsEditingCat] = useState(false);
  const [catFormData, setCatFormData] = useState({
    id: "",
    name: "",
    row: "top",
    order: 0,
  });

  // State Sản phẩm (Inline bên phải)
  const [activeAddFormCategoryId, setActiveAddFormCategoryId] = useState(null);
  const [activeEditItemId, setActiveEditItemId] = useState(null);
  const [itemFormData, setItemFormData] = useState({
    id: "",
    name: "",
    link: "",
    series: "",
    image: "", // Bổ sung trường ảnh
    order: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/product-manager`);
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

  // --- LOGIC CATEGORY ---
  const handleEditCatClick = (cat) => {
    setIsEditingCat(true);
    setCatFormData({
      id: cat.id,
      name: cat.name,
      row: cat.row || "top",
      order: cat.order || 0,
    });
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
        setIsEditingCat(false);
        setCatFormData({ id: "", name: "", row: "top", order: 0 });
        fetchData();
      }
    } catch (err) {
      toast.error("Lỗi lưu danh mục");
    }
  };

  // --- LOGIC PRODUCT ITEM ---
  const handleToggleAddForm = (catId) => {
    setActiveEditItemId(null);
    if (activeAddFormCategoryId === catId) {
      setActiveAddFormCategoryId(null);
    } else {
      setActiveAddFormCategoryId(catId);
      setItemFormData({ id: "", name: "", link: "", series: "", image: "", order: 0 });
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
      }
    } catch (err) {
      toast.error("Lỗi lưu sản phẩm");
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Xóa ${type === "category" ? "danh mục" : "sản phẩm"} này?`)) return;
    const endpoint = type === "category" ? `/category/${id}` : `/item/${id}`;
    try {
      const res = await fetch(`${API_URL}/api/product-manager${endpoint}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message);
        fetchData();
      }
    } catch (err) {
      toast.error("Lỗi khi xóa");
    }
  };

  // --- LOGIC UI ---
  const toggleSeries = (catId, seriesName) => {
    const key = `${catId}-${seriesName}`;
    setCollapsedSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAll = (shouldCollapse) => {
    const newState = {};
    data.forEach((cat) => {
      const seriesNames = [
        ...new Set((cat.items || []).map((i) => i.series?.toUpperCase() || "SẢN PHẨM LẺ (KHÔNG CÓ SERIES)")),
      ];
      seriesNames.forEach((s) => {
        newState[`${cat.id}-${s}`] = shouldCollapse;
      });
    });
    setCollapsedSeries(newState);
  };

  const groupItemsBySeries = (items) => {
    return items.reduce((groups, item) => {
      const s = item.series?.trim() ? item.series.toUpperCase() : "SẢN PHẨM LẺ (KHÔNG CÓ SERIES)";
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
          <span>{isEditingCat ? "SỬA" : "THÊM"} DANH MỤC</span>
          {isEditingCat && (
            <button className="btn-cancel-mini" onClick={() => setIsEditingCat(false)}>
              <FaTimes />
            </button>
          )}
        </div>
        <form onSubmit={handleSaveCategory}>
          <div className="form-group">
            <label className="form-label">Tên danh mục</label>
            <input
              className="form-control"
              value={catFormData.name}
              onChange={(e) => setCatFormData({ ...catFormData, name: e.target.value })}
              placeholder="VD: Drones, Phụ kiện..."
            />
          </div>
          <div className="form-group">
            <label className="form-label">Vị trí hiển thị</label>
            <select
              className="form-control"
              value={catFormData.row}
              onChange={(e) => setCatFormData({ ...catFormData, row: e.target.value })}
            >
              <option value="top">Hàng Trên (TOP)</option>
              <option value="bottom">Hàng Dưới (BOTTOM)</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" style={{ width: "100%" }}>
            <FaSave /> {isEditingCat ? "Cập Nhật" : "Lưu Danh Mục"}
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

      {/* CỘT PHẢI: DANH SÁCH TREE */}
      <div className="ind-panel-list">
        {loading ? (
          <div className="empty-state">Đang tải dữ liệu...</div>
        ) : (
          data.map((cat) => {
            const grouped = groupItemsBySeries(cat.items || []);
            const isFormOpen = activeAddFormCategoryId === cat.id;

            return (
              <div key={cat.id} className={`cat-card-wrapper level-0 ${cat.row}`}>
                <div className="cat-card-header">
                  <div className="cat-header-left">
                    <FaLayerGroup className="cat-icon" />
                    <span className="cat-title">{cat.name}</span>
                    <span className={`badge-status ${cat.row}`}>{cat.row.toUpperCase()}</span>
                  </div>
                  <div className="cat-header-right">
                    <button
                      className="btn-icon-s"
                      style={{ marginRight: 8 }}
                      onClick={() => handleEditCatClick(cat)}
                      title="Sửa danh mục"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn-icon-s btn-del"
                      style={{ marginRight: 15 }}
                      onClick={() => handleDelete("category", cat.id)}
                      title="Xóa danh mục"
                    >
                      <FaTrash />
                    </button>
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
                        {activeEditItemId ? <FaEdit /> : <FaPlus />}
                        {activeEditItemId ? ` SỬA: ${itemFormData.name}` : ` THÊM SẢN PHẨM VÀO: ${cat.name}`}
                      </div>
                      <div className="form-grid-layout">
                        <div className="input-field">
                          <label>Tên sản phẩm</label>
                          <input
                            value={itemFormData.name}
                            onChange={(e) => setItemFormData({ ...itemFormData, name: e.target.value })}
                            placeholder="Tên..."
                          />
                        </div>
                        <div className="input-field">
                          <label>Series</label>
                          <input
                            value={itemFormData.series}
                            onChange={(e) => setItemFormData({ ...itemFormData, series: e.target.value })}
                            placeholder="VD: MAVIC 3 SERIES"
                          />
                        </div>
                        <div className="input-field">
                          <label>Đường dẫn</label>
                          <input
                            value={itemFormData.link}
                            onChange={(e) => setItemFormData({ ...itemFormData, link: e.target.value })}
                            placeholder="/products/abc"
                          />
                        </div>
                        <div className="input-field">
                          <label>Link ảnh</label>
                          <input
                            value={itemFormData.image}
                            onChange={(e) => setItemFormData({ ...itemFormData, image: e.target.value })}
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                      <div className="form-footer-action">
                        {activeEditItemId && (
                          <button
                            className="btn-utility"
                            style={{ width: "auto", marginRight: 10 }}
                            onClick={() => {
                              setActiveEditItemId(null);
                              setActiveAddFormCategoryId(null);
                            }}
                          >
                            Hủy
                          </button>
                        )}
                        <button className="btn-save-item" onClick={() => handleSaveItem(cat.id)}>
                          <FaSave /> {activeEditItemId ? "Cập Nhật" : "Lưu Sản Phẩm"}
                        </button>
                      </div>
                    </div>
                  )}

                  {Object.keys(grouped).map((seriesName) => {
                    const key = `${cat.id}-${seriesName}`;
                    const isCollapsed = collapsedSeries[key];
                    const isIndividual = seriesName.includes("KHÔNG CÓ SERIES");

                    return (
                      <div key={seriesName} className={`series-block ${isIndividual ? "is-misc" : ""}`}>
                        <div
                          className={`series-row-header ${isCollapsed ? "collapsed" : ""}`}
                          onClick={() => toggleSeries(cat.id, seriesName)}
                        >
                          <div className="series-info">
                            {isCollapsed ? <FaChevronRight /> : <FaChevronDown />}
                            <span className="series-text">{seriesName}</span>
                          </div>
                          <span className="count-label">{grouped[seriesName].length} SP</span>
                        </div>

                        {!isCollapsed && (
                          <div className="items-container">
                            {grouped[seriesName].map((item) => (
                              <div key={item.id} className="item-row">
                                <div className="item-info">
                                  {item.image ? (
                                    <img src={item.image} alt="" className="item-product-img" />
                                  ) : (
                                    <div className="item-product-img-placeholder">
                                      <FaBoxOpen />
                                    </div>
                                  )}
                                  <div className="item-text-group">
                                    <span className="item-name">{item.name}</span>
                                    <span className="item-link-hint">{item.link}</span>
                                  </div>
                                </div>
                                <div className="item-actions">
                                  <button className="btn-icon-s" onClick={() => handleEditItemClick(cat.id, item)}>
                                    <FaEdit />
                                  </button>
                                  <button className="btn-icon-s btn-del" onClick={() => handleDelete("item", item.id)}>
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
          })
        )}
      </div>
    </div>
  );
}