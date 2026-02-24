import React, { useState, useRef } from "react";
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

const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const FeatureBlock = ({ section, index, onUpdate, onDelete, onUpload }) => {
  const mediaType = getMediaType(section.image);

  // --- STATE CHO UPLOAD ẢNH SẢN PHẨM LIÊN QUAN ---
  const fileInputRef = useRef(null);
  const [uploadProdIndex, setUploadProdIndex] = useState(null);

  // --- LOGIC THÔNG SỐ ĐÈ LÊN ẢNH ---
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

  // --- LOGIC SẢN PHẨM LIÊN QUAN (PAYLOADS) ---
  const relatedProducts = section.relatedProducts || [];

  const addProduct = () => {
    const newProds = [...relatedProducts];
    newProds.push({
      id: Date.now(),
      title: "Tên sản phẩm",
      description: "Mô tả ngắn gọn về tính năng...",
      image: "",
      link: "#",
    });
    onUpdate(index, "relatedProducts", newProds);
  };

  const updateProduct = (prodIdx, field, val) => {
    const newProds = [...relatedProducts];
    newProds[prodIdx][field] = val;
    onUpdate(index, "relatedProducts", newProds);
  };

  const removeProduct = (prodIdx) => {
    const newProds = relatedProducts.filter((_, i) => i !== prodIdx);
    onUpdate(index, "relatedProducts", newProds);
  };

  const triggerProductUpload = (prodIdx) => {
    setUploadProdIndex(prodIdx);
    fileInputRef.current.click();
  };

  const handleProductFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateProduct(uploadProdIndex, "image", reader.result);
      e.target.value = null;
      setUploadProdIndex(null);
    };
    reader.readAsDataURL(file);
  };

  const gapX = section.overlayGapX !== undefined ? section.overlayGapX : 8;
  const gapY = section.overlayGapY !== undefined ? section.overlayGapY : 8;

  return (
    <div className="pb-section-card feature-block">
      {/* Input ẩn dùng cho việc upload ảnh sản phẩm liên quan */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleProductFileUpload}
        accept="image/*"
      />

      <div className="pb-card-header">
        <span className="pb-card-title">
          KHỐI #{index + 1}: HERO FEATURE & PAYLOADS
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      {/* --- PHẦN 1: NỘI DUNG BÊN NGOÀI --- */}
      <div className="fb-external-content">
        <div style={{ display: 'flex', gap: '20px', marginBottom: '15px' }}>
          <div className="fb-section-header-tool" style={{ flex: 1, margin: 0 }}>
            <label className="pb-label">VỊ TRÍ NỘI DUNG NGOÀI</label>
            <select className="pb-select-mini" value={section.headerPos || "top"} onChange={(e) => onUpdate(index, "headerPos", e.target.value)}>
              <option value="top">Nằm trên Media</option>
              <option value="bottom">Nằm dưới Media</option>
              <option value="none">Ẩn nội dung ngoài</option>
            </select>
          </div>
          
          {/* CÔNG CỤ CHỌN TRÀN VIỀN / THU GỌN */}
          <div className="fb-section-header-tool" style={{ flex: 1, margin: 0 }}>
            <label className="pb-label" style={{ color: '#2ecc71' }}>KÍCH THƯỚC MEDIA NỀN</label>
            <select className="pb-select-mini" value={section.isFullWidth ? "true" : "false"} onChange={(e) => onUpdate(index, "isFullWidth", e.target.value === "true")}>
              <option value="false">Nằm gọn trong khung (Bo góc)</option>
              <option value="true">Tràn viền màn hình (100% Width)</option>
            </select>
          </div>
        </div>

        {section.headerPos !== "none" && (
          <div className="fb-external-inputs">
            {/* HÀNG TIÊU ĐỀ KÈM NÚT CHỌN MÀU */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
              <input
                className="pb-input large"
                style={{ flex: 1, margin: 0 }}
                value={section.headerTitle || ""}
                onChange={(e) => onUpdate(index, "headerTitle", e.target.value)}
                placeholder="Tiêu đề lớn (VD: Multi-Payload, Multi-Scene)"
              />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{fontSize: '9px', color: '#64748b'}}>Màu chữ</span>
                <input
                  type="color"
                  value={section.headerTitleColor || "#ffffff"}
                  onChange={(e) => onUpdate(index, "headerTitleColor", e.target.value)}
                  style={{ width: '30px', height: '30px', padding: '0', cursor: 'pointer', border: 'none', background: 'transparent' }}
                  title="Màu chữ tiêu đề"
                />
              </div>
            </div>
            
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
          <div className="fb-live-preview-container">
            {section.image && (
              <button
                className="fb-remove-media-btn"
                onClick={() => onUpdate(index, "image", "")}
                title="Xóa Media"
              >
                <FaTrash size={12} />
              </button>
            )}
            <div className="fb-media-render">
              {mediaType === "video" && (
                <video
                  src={section.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls={false}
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
                    e.target.src =
                      "https://via.placeholder.com/800x450?text=Lỗi+Link+Ảnh";
                  }}
                />
              )}
              {!section.image && (
                <div className="fb-empty-state-media">
                  Chưa có ảnh/video nền
                </div>
              )}
            </div>

            <div className="fb-preview-overlay">
              <div
                style={{
                  position: "absolute",
                  top: `${gapY}%`,
                  bottom: `${gapY}%`,
                  left: `${gapX}%`,
                  right: `${gapX}%`,
                  pointerEvents: "none",
                  border: "1px dashed rgba(255,255,255,0.4)",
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
              <FaCloudUploadAlt /> Upload File Nền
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
      <div className="fb-overlay-control" style={{ marginBottom: "20px" }}>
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

      {/* --- PHẦN 4: SẢN PHẨM LIÊN QUAN (PAYLOADS) BÊN DƯỚI --- */}
      <div
        className="fb-related-products"
        style={{
          background: "#f8fafc",
          padding: "15px",
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
        }}
      >
        <label className="pb-label">
          CÁC SẢN PHẨM / PAYLOAD LIÊN QUAN (HIỂN THỊ BÊN DƯỚI)
        </label>
        <textarea
          className="pb-textarea"
          value={section.relatedDesc || ""}
          onChange={(e) => onUpdate(index, "relatedDesc", e.target.value)}
          placeholder="Mô tả chung cho phần sản phẩm liên quan (VD: Depending on the task, Matrice 400 can be equipped...)"
          rows="2"
          style={{ marginBottom: "15px" }}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "15px",
          }}
        >
          {relatedProducts.map((prod, pIdx) => (
            <div
              key={prod.id}
              style={{
                padding: "15px",
                background: "#fff",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                  fontSize: "13px",
                }}
              >
                <strong>Sản phẩm #{pIdx + 1}</strong>
                <button
                  onClick={() => removeProduct(pIdx)}
                  style={{
                    color: "#ef4444",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                  }}
                >
                  <FaTrash />
                </button>
              </div>
              <input
                className="pb-input-sm"
                value={prod.title}
                onChange={(e) => updateProduct(pIdx, "title", e.target.value)}
                placeholder="Tên sản phẩm (VD: Zenmuse H30 Series)"
                style={{ marginBottom: 10 }}
              />
              <textarea
                className="pb-textarea"
                value={prod.description}
                onChange={(e) =>
                  updateProduct(pIdx, "description", e.target.value)
                }
                placeholder="Mô tả chi tiết tính năng..."
                rows="3"
                style={{ marginBottom: 10 }}
              />
              <input
                className="pb-input-sm"
                value={prod.link}
                onChange={(e) => updateProduct(pIdx, "link", e.target.value)}
                placeholder="Link nút (VD: Learn More)"
                style={{ marginBottom: 15 }}
              />

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  background: "#f1f5f9",
                  padding: "10px",
                  borderRadius: "6px",
                }}
              >
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    background: "#fff",
                    border: "1px solid #ddd",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    borderRadius: "4px",
                  }}
                >
                  {prod.image ? (
                    <img
                      src={prod.image}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <FaImage color="#ccc" size={20} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <button
                    onClick={() => triggerProductUpload(pIdx)}
                    className="pb-upload-btn-block"
                    style={{
                      padding: "6px",
                      fontSize: "11px",
                      marginBottom: "5px",
                      background: "#475569",
                    }}
                  >
                    <FaCloudUploadAlt /> Upload Ảnh SP
                  </button>
                  <input
                    className="pb-url-input"
                    style={{ height: "24px", fontSize: "11px" }}
                    value={prod.image || ""}
                    onChange={(e) =>
                      updateProduct(pIdx, "image", e.target.value)
                    }
                    placeholder="Hoặc dán link ảnh..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={addProduct}
          className="fb-add-item-mini"
          style={{
            marginTop: "15px",
            width: "100%",
            justifyContent: "center",
            padding: "12px",
            background: "#fff",
            border: "2px dashed #cbd5e1",
            color: "#64748b",
          }}
        >
          <FaPlus /> Thêm Sản Phẩm Liên Quan
        </button>
      </div>
    </div>
  );
};

export default FeatureBlock;
