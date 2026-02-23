import React from "react";
import {
  FaTrash,
  FaCloudUploadAlt,
  FaPlus,
  FaVideo,
  FaImage,
} from "react-icons/fa";
import { getMediaType } from "../MediaHelper";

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

// Helper lấy ID Youtube nếu link là Youtube
const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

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

  // Lấy giá trị khoảng cách căn lề (Mặc định là 8% nếu chưa nhập)
  const gapX = section.overlayGapX !== undefined ? section.overlayGapX : 8;
  const gapY = section.overlayGapY !== undefined ? section.overlayGapY : 8;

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

      {/* --- PHẦN 1: NỘI DUNG BÊN NGOÀI --- */}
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

      {/* --- PHẦN 2: TÍCH HỢP LIVE PREVIEW VÀO MEDIA NỀN --- */}
      <div className="fb-media-control">
        <div className="fb-media-label-group">
          <label className="pb-label" style={{ margin: 0 }}>
            MEDIA NỀN & PREVIEW TRỰC TIẾP
          </label>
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
          {/* VÙNG CHỨA PREVIEW KẾT HỢP */}
          <div className="fb-live-preview-container">
            {/* Nút xóa Media */}
            {section.image && (
              <button
                className="fb-remove-media-btn"
                onClick={() => onUpdate(index, "image", "")}
                title="Xóa Media"
              >
                <FaTrash size={12} />
              </button>
            )}

            {/* Render Video/Image trực tiếp ép full khung */}
            <div className="fb-media-render">
              {mediaType === "video" && (
                <video
                  src={section.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls={false} /* Không dùng controls để tránh viền đen */
                />
              )}
              {mediaType === "youtube" && (
                <iframe
                  src={`https://www.youtube.com/embed/${getYouTubeId(section.image)}?autoplay=1&mute=1&loop=1&playlist=${getYouTubeId(section.image)}&controls=0`}
                  frameBorder="0"
                  allowFullScreen
                  title="youtube-preview"
                />
              )}
              {mediaType === "image" && (
                <img 
                  src={section.image} 
                  alt="Preview" 
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/800x450?text=Lỗi+Link+Ảnh"; // Hiện thông báo lỗi
                  }}
                />
              )}
              {!section.image && (
                <div className="fb-empty-state-media">
                  Chưa có ảnh/video nền
                </div>
              )}
            </div>

            {/* Lớp thông số đè thẳng lên Media */}
            <div className="fb-preview-overlay">
              <div
                style={{
                  position: "absolute",
                  top: `${gapY}%`,
                  bottom: `${gapY}%`,
                  left: `${gapX}%`,
                  right: `${gapX}%`,
                  pointerEvents: "none",
                  border:
                    "1px dashed rgba(255,255,255,0.4)" /* Viền đứt nét mờ */,
                }}
              >
                {section.items?.map((item) => (
                  <div
                    key={item.id}
                    className={`fb-preview-item pos-${item.position}`}
                    style={{ color: item.color || "#ffffff" }}
                  >
                    <div className="fb-preview-title">
                      {item.title || "Tiêu đề"}
                    </div>
                    <div className="fb-preview-desc">
                      {item.description || "Mô tả"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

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

      {/* --- PHẦN 3: ĐIỀU KHIỂN THÔNG SỐ & CĂN LỀ --- */}
      <div className="fb-overlay-control">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <label className="pb-label" style={{ margin: 0 }}>
            THÔNG SỐ ĐÈ LÊN MEDIA
          </label>

          {/* Công cụ căn lề */}
          <div
            style={{
              display: "flex",
              gap: "15px",
              alignItems: "center",
              background: "#f1f5f9",
              padding: "6px 12px",
              borderRadius: "8px",
            }}
          >
            <span
              style={{ fontSize: "11px", fontWeight: "bold", color: "#64748b" }}
            >
              CĂN LỀ (%):
            </span>
            <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
              <span style={{ fontSize: "11px", color: "#64748b" }}>Ngang</span>
              <input
                type="number"
                className="pb-input-sm"
                style={{ width: "60px", margin: 0, padding: "4px 8px" }}
                value={gapX}
                onChange={(e) =>
                  onUpdate(index, "overlayGapX", Number(e.target.value))
                }
              />
            </div>
            <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
              <span style={{ fontSize: "11px", color: "#64748b" }}>Dọc</span>
              <input
                type="number"
                className="pb-input-sm"
                style={{ width: "60px", margin: 0, padding: "4px 8px" }}
                value={gapY}
                onChange={(e) =>
                  onUpdate(index, "overlayGapY", Number(e.target.value))
                }
              />
            </div>
          </div>
        </div>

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
