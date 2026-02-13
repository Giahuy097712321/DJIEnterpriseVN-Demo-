import React from "react";
import {
  FaTrash,
  FaCloudUploadAlt,
  FaPlus,
  FaVideo,
  FaImage,
  FaArrowsAltV,
} from "react-icons/fa";
import { MediaPreview, getMediaType } from "./MediaHelper";

const POSITIONS = [
  { id: "top-left", label: "↖" },
  { id: "top-center", label: "↑" },
  { id: "top-right", label: "↗" },
  { id: "mid-left", label: "←" },
  { id: "center", label: "•" },
  { id: "mid-right", label: "→" },
  { id: "bottom-left", label: "↙" },
  { id: "bottom-center", label: "↓" },
  { id: "bottom-right", label: "↘" },
];

const FeatureBlock = ({ section, index, onUpdate, onDelete, onUpload }) => {
  const mediaType = getMediaType(section.image);

  // Thêm cụm thông số đè lên ảnh
  const addOverlayItem = () => {
    const newItems = section.items ? [...section.items] : [];
    newItems.push({
      id: Date.now(),
      title: "55 Mins",
      description: "Flight Time",
      position: "bottom-left",
      color: "#ffffff",
    });
    onUpdate(index, "items", newItems);
  };

  const updateOverlayItem = (idx, field, val) => {
    const newItems = [...section.items];
    newItems[idx][field] = val;
    onUpdate(index, "items", newItems);
  };

  return (
    <div className="pb-section-card feature-block">
      <div className="pb-card-header">
        <span className="pb-card-title">
          KHỐI #{index + 1}: HERO FEATURE (DJI STYLE)
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      {/* --- PHẦN 1: NỘI DUNG BÊN NGOÀI (Tiêu đề & Đoạn văn) --- */}
      <div className="fb-external-content">
        <div className="fb-section-header-tool">
          <label className="pb-label">NỘI DUNG NGOÀI MEDIA</label>
          <select
            className="pb-select-mini"
            value={section.headerPos || "top"}
            onChange={(e) => onUpdate(index, "headerPos", e.target.value)}
          >
            <option value="top">Nằm trên Media</option>
            <option value="bottom">Nằm dưới Media</option>
            <option value="none">Ẩn nội dung ngoài</option>
          </select>
        </div>

        {section.headerPos !== "none" && (
          <div className="fb-external-inputs">
            <input
              className="pb-input large"
              value={section.headerTitle || ""}
              onChange={(e) => onUpdate(index, "headerTitle", e.target.value)}
              placeholder="Tiêu đề lớn (VD: Extended Flight Time...)"
            />
            <textarea
              className="pb-textarea"
              value={section.headerDesc || ""}
              onChange={(e) => onUpdate(index, "headerDesc", e.target.value)}
              placeholder="Mô tả chi tiết nằm ngoài media..."
              rows="3"
            />
          </div>
        )}
      </div>

      {/* --- PHẦN 2: MEDIA (Video/Ảnh) --- */}
      <div className="fb-media-control">
        <div className="fb-media-label-group">
          <label className="pb-label">MEDIA NỀN</label>
          <span className={`media-badge ${mediaType}`}>
            {mediaType === "video" || mediaType === "youtube" ? (
              <FaVideo />
            ) : (
              <FaImage />
            )}{" "}
            {mediaType.toUpperCase()}
          </span>
        </div>
        <div className="fb-bg-wrapper">
          <MediaPreview
            url={section.image}
            onDelete={() => onUpdate(index, "image", "")}
          />
          <div className="fb-upload-actions">
            <button
              className="pb-upload-btn-block"
              onClick={() => onUpload(index)}
            >
              <FaCloudUploadAlt /> Upload File
            </button>
            <input
              className="pb-url-input"
              value={section.image || ""}
              onChange={(e) => onUpdate(index, "image", e.target.value)}
              placeholder="Dán link Video/Ảnh..."
            />
          </div>
        </div>
      </div>

      {/* --- PHẦN 3: THÔNG SỐ ĐÈ LÊN (Overlay Items) --- */}
      <div className="fb-overlay-control">
        <label className="pb-label">THÔNG SỐ ĐÈ LÊN MEDIA</label>
        <div className="fb-items-grid">
          {section.items?.map((item, i) => (
            <div key={item.id} className="fb-item-card">
              <div className="fb-item-header">
                <div className="fb-position-picker">
                  {POSITIONS.map((pos) => (
                    <button
                      key={pos.id}
                      className={`pos-btn ${item.position === pos.id ? "active" : ""}`}
                      onClick={() => updateOverlayItem(i, "position", pos.id)}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    const newItems = section.items.filter(
                      (_, idx) => idx !== i,
                    );
                    onUpdate(index, "items", newItems);
                  }}
                  className="fb-remove-btn"
                >
                  <FaTrash />
                </button>
              </div>
              <input
                className="pb-input-sm"
                value={item.title}
                onChange={(e) => updateOverlayItem(i, "title", e.target.value)}
                placeholder="Số/Tiêu đề"
              />
              <input
                className="pb-input-sm"
                value={item.description}
                onChange={(e) =>
                  updateOverlayItem(i, "description", e.target.value)
                }
                placeholder="Nhãn/Mô tả"
              />
            </div>
          ))}
          <button onClick={addOverlayItem} className="fb-add-item-mini">
            <FaPlus /> Thêm thông số
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeatureBlock;
