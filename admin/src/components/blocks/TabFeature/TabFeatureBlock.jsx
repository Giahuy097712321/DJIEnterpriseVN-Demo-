import React from "react";
import { FaTrash, FaPlus, FaCloudUploadAlt } from "react-icons/fa";
import { MediaPreview } from "../MediaHelper";

const TabFeatureBlock = ({
  section,
  index,
  onUpdate,
  onDelete,
  onUpload,
  onAddTab,
  onUpdateTab,
  onRemoveTab,
}) => {
  return (
    <div className="pb-section-card">
      <div className="pb-card-header">
        <span className="pb-card-title">KHỐI #{index + 1}: GIAO DIỆN TAB</span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa khối
        </button>
      </div>

      <div className="tf-title-wrapper" style={{ marginBottom: "20px" }}>
        <label className="pb-label">TIÊU ĐỀ LỚN & MÔ TẢ CHUNG</label>
        <div className="tf-input-group" style={{ marginBottom: "10px" }}>
          <input
            className="pb-input large tf-input-flex"
            value={section.title || ""}
            onChange={(e) => onUpdate(index, "title", e.target.value)}
            placeholder="Ví dụ: Next-Gen Intelligent Battery Station"
          />
          <div className="tf-color-picker-group" style={{ alignItems: 'flex-start' }}>
            <span className="tf-color-label">Màu chữ / Gradient</span>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "4px", border: "1px solid #e2e8f0", background: section.titleColor || "#ffffff", position: "relative", overflow: "hidden", flexShrink: 0 }}>
                <input
                  type="color"
                  style={{ opacity: 0, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", cursor: "pointer" }}
                  value={/^#[0-9A-F]{6}$/i.test(section.titleColor) ? section.titleColor : "#ffffff"}
                  onChange={(e) => onUpdate(index, "titleColor", e.target.value)}
                />
              </div>
              <input
                className="pb-input"
                style={{ margin: 0, fontSize: "11px", padding: "4px 8px", width: "120px", height: "30px" }}
                value={section.titleColor || ""}
                onChange={(e) => onUpdate(index, "titleColor", e.target.value)}
                placeholder="#Hex or Gradient"
              />
            </div>
          </div>
        </div>
        <textarea
          className="pb-textarea"
          rows="2"
          value={section.description || ""}
          onChange={(e) => onUpdate(index, "description", e.target.value)}
          placeholder="Mô tả phụ bên dưới tiêu đề chính (Tuỳ chọn)..."
          style={{ marginBottom: "0" }}
        />
      </div>

      {/* TÙY CHỌN BỐ CỤC */}
      <div style={{ display: "flex", gap: "20px", padding: "15px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", marginBottom: "20px" }}>
        <div style={{ flex: 1 }}>
          <label className="pb-label" style={{ color: '#0050b8' }}>BỐ CỤC TAB (LAYOUT)</label>
          <select 
            className="pb-select-mini" 
            style={{ width: "100%", height: "36px" }}
            value={section.tabLayout || "horizontal"} 
            onChange={(e) => onUpdate(index, "tabLayout", e.target.value)}
          >
            <option value="horizontal">Tab Ngang (Mặc định, nút bên dưới ảnh)</option>
            <option value="vertical">Tab Dọc (Nút nằm bên cạnh ảnh)</option>
            <option value="zigzag">Tab Zigzag (Ảnh & Chữ ngang hàng, Nút ở dưới)</option>
          </select>
        </div>

        {/* Ô CHỌN VỊ TRÍ NÀY SẼ HIỆN KHI CHỌN DỌC HOẶC ZIGZAG */}
        {(section.tabLayout === "vertical" || section.tabLayout === "zigzag") && (
          <div style={{ flex: 1 }}>
            <label className="pb-label" style={{ color: '#e59934' }}>VỊ TRÍ MEDIA</label>
            <select 
              className="pb-select-mini" 
              style={{ width: "100%", height: "36px" }}
              value={section.mediaPosition || "left"} 
              onChange={(e) => onUpdate(index, "mediaPosition", e.target.value)}
            >
              <option value="left">Ảnh bên Trái - Chữ bên Phải</option>
              <option value="right">Ảnh bên Phải - Chữ bên Trái</option>
            </select>
          </div>
        )}
      </div>

      <label className="pb-label">QUẢN LÝ CÁC TAB CHI TIẾT</label>
      {section.tabs?.map((tab, tIndex) => (
        <div key={tab.id} className="pb-tab-card">
          <div className="pb-tab-header">
            <strong className="tf-tab-title">TAB #{tIndex + 1}</strong>
            <button
              onClick={() => onRemoveTab(index, tIndex)}
              className="pb-delete-btn"
            >
              <FaTrash /> Xóa
            </button>
          </div>
          <div className="pb-grid-2">
            <div>
              <label className="pb-label">TÊN NÚT TAB (TIÊU ĐỀ NHỎ)</label>
              <input
                className="pb-input"
                value={tab.label}
                onChange={(e) =>
                  onUpdateTab(index, tIndex, "label", e.target.value)
                }
                placeholder="VD: Multiple Charging Modes"
              />
              <label className="pb-label">MÔ TẢ CHI TIẾT CỦA TAB NÀY</label>
              <textarea
                className="pb-textarea"
                rows="4"
                value={tab.description}
                onChange={(e) =>
                  onUpdateTab(index, tIndex, "description", e.target.value)
                }
              />
            </div>
            <div>
              <label className="pb-label">MEDIA</label>
              <MediaPreview
                url={tab.image}
                onDelete={() => onUpdateTab(index, tIndex, "image", "")}
              />
              <div className="pb-upload-area">
                <button
                  className="pb-upload-btn-block"
                  onClick={() => onUpload(index, tIndex)}
                >
                  <FaCloudUploadAlt /> Upload File
                </button>
                <input
                  className="pb-url-input"
                  value={tab.image}
                  onChange={(e) =>
                    onUpdateTab(index, tIndex, "image", e.target.value)
                  }
                  placeholder="Dán URL YouTube/Ảnh..."
                />
              </div>
            </div>
          </div>
        </div>
      ))}
      <button onClick={() => onAddTab(index)} className="pb-add-tab-btn">
        <FaPlus /> Thêm Tab Mới
      </button>
    </div>
  );
};

export default TabFeatureBlock;
