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

      <div className="tf-title-wrapper">
        <label className="pb-label">TIÊU ĐỀ LỚN</label>
        <div className="tf-input-group">
          <input
            className="pb-input large tf-input-flex"
            value={section.title}
            onChange={(e) => onUpdate(index, "title", e.target.value)}
          />
          <div className="tf-color-picker-group">
            <span className="tf-color-label">Màu chữ</span>
            <input
              type="color"
              className="tf-color-input"
              value={section.titleColor || "#ffffff"}
              onChange={(e) => onUpdate(index, "titleColor", e.target.value)}
              title="Màu chữ tiêu đề"
            />
          </div>
        </div>
      </div>

      <label className="pb-label">QUẢN LÝ CÁC TAB</label>
      {section.tabs.map((tab, tIndex) => (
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
              <label className="pb-label">TÊN NÚT TAB</label>
              <input
                className="pb-input"
                value={tab.label}
                onChange={(e) =>
                  onUpdateTab(index, tIndex, "label", e.target.value)
                }
              />
              <label className="pb-label">MÔ TẢ NGẮN</label>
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
