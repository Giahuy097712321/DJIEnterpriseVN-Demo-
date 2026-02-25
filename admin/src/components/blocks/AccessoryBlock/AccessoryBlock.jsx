import React, { useState, useRef } from "react";
import { FaTrash, FaCloudUploadAlt, FaPlus, FaImage } from "react-icons/fa";
import "./AccessoryBlock.css";

const AccessoryBlock = ({ section, index, onUpdate, onDelete }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null); // Ref riêng cho ảnh Thumb
  const [uploadState, setUploadState] = useState({ index: null, type: null });

  const accessories = section.items || [];

  const addAccessory = () => {
    const newAcc = [...accessories];
    newAcc.push({
      id: Date.now(),
      title: "Tên phụ kiện",
      description: "Mô tả phụ kiện...",
      image: "", // Ảnh chính (bên trái)
      thumbImage: "", // Ảnh nhỏ (bên phải)
      buttonText: "Buy Now",
      buttonLink: "#",
    });
    onUpdate(index, "items", newAcc);
    setActiveIndex(newAcc.length - 1);
  };

  const updateAccessory = (accIndex, field, val) => {
    const newAcc = [...accessories];
    newAcc[accIndex][field] = val;
    onUpdate(index, "items", newAcc);
  };

  const removeAccessory = (accIndex, e) => {
    e.stopPropagation();
    const newAcc = accessories.filter((_, i) => i !== accIndex);
    onUpdate(index, "items", newAcc);
    if (activeIndex >= newAcc.length)
      setActiveIndex(Math.max(0, newAcc.length - 1));
  };

  const triggerUpload = (accIndex, type) => {
    setUploadState({ index: accIndex, type });
    if (type === "thumb") thumbInputRef.current.click();
    else fileInputRef.current.click();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateAccessory(
        uploadState.index,
        uploadState.type === "thumb" ? "thumbImage" : "image",
        reader.result,
      );
      e.target.value = null;
      setUploadState({ index: null, type: null });
    };
    reader.readAsDataURL(file);
  };

  const activeAcc = accessories[activeIndex] || {};

  return (
    <div className="pb-section-card accessory-block">
      {/* 2 Input ẩn để xử lý upload riêng biệt */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
        accept="image/*"
      />
      <input
        type="file"
        ref={thumbInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
        accept="image/*"
      />

      <div className="pb-card-header">
        <span className="pb-card-title">
          KHỐI #{index + 1}: ACCESSORY (MASTER-DETAIL)
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      <div className="ab-main-title-config">
        <label className="pb-label">TIÊU ĐỀ CHÍNH CỦA SECTION</label>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <input
            className="pb-input large"
            style={{ flex: 1, margin: 0 }}
            value={section.title || ""}
            onChange={(e) => onUpdate(index, "title", e.target.value)}
            placeholder="VD: Comprehensive Accessory Upgrades"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span style={{ fontSize: "9px", color: "#64748b" }}>Màu chữ / Gradient</span>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "4px", border: "1px solid #e2e8f0", background: section.titleColor || "#e59934", position: "relative", overflow: "hidden", flexShrink: 0 }}>
                <input
                  type="color"
                  style={{ opacity: 0, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", cursor: "pointer" }}
                  value={/^#[0-9A-F]{6}$/i.test(section.titleColor) ? section.titleColor : "#e59934"}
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
      </div>

      <div className="ab-layout-editor">
        <div className="ab-list-editor">
          <label className="pb-label">DANH SÁCH PHỤ KIỆN</label>
          <div className="ab-items-list">
            {accessories.map((acc, i) => (
              <div
                key={acc.id}
                className={`ab-item-card ${activeIndex === i ? "active" : ""}`}
                onClick={() => setActiveIndex(i)}
              >
                <div className="ab-item-header">
                  <strong>Phụ kiện #{i + 1}</strong>
                  <button
                    className="ab-remove-btn"
                    onClick={(e) => removeAccessory(i, e)}
                  >
                    <FaTrash size={12} />
                  </button>
                </div>

                {activeIndex === i && (
                  <div
                    className="ab-item-form"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      className="pb-input-sm"
                      value={acc.title}
                      onChange={(e) =>
                        updateAccessory(i, "title", e.target.value)
                      }
                      placeholder="Tên phụ kiện..."
                    />
                    <textarea
                      className="pb-textarea"
                      rows="3"
                      value={acc.description}
                      onChange={(e) =>
                        updateAccessory(i, "description", e.target.value)
                      }
                      placeholder="Mô tả phụ kiện..."
                      style={{ marginBottom: "10px" }}
                    />

                    {/* KHUNG UPLOAD ẢNH CHÍNH */}
                    <div className="ab-image-upload-row">
                      <div className="ab-thumb-preview">
                        {acc.image ? (
                          <img src={acc.image} alt="" />
                        ) : (
                          <FaImage color="#ccc" />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <button
                          className="pb-upload-btn-block"
                          style={{
                            marginBottom: "5px",
                            padding: "4px",
                            fontSize: "11px",
                          }}
                          onClick={() => triggerUpload(i, "main")}
                        >
                          Upload ẢNH CHÍNH
                        </button>
                        <input
                          className="pb-url-input"
                          style={{ height: "24px", fontSize: "11px" }}
                          value={acc.image || ""}
                          onChange={(e) =>
                            updateAccessory(i, "image", e.target.value)
                          }
                          placeholder="Link ảnh lớn..."
                        />
                      </div>
                    </div>

                    {/* KHUNG UPLOAD ẢNH THUMBNAIL */}
                    <div
                      className="ab-image-upload-row"
                      style={{ marginTop: "10px" }}
                    >
                      <div className="ab-thumb-preview">
                        {acc.thumbImage ? (
                          <img src={acc.thumbImage} alt="" />
                        ) : (
                          <FaImage color="#ccc" />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <button
                          className="pb-upload-btn-block"
                          style={{
                            marginBottom: "5px",
                            padding: "4px",
                            fontSize: "11px",
                            background: "#475569",
                          }}
                          onClick={() => triggerUpload(i, "thumb")}
                        >
                          Upload ẢNH NHỎ
                        </button>
                        <input
                          className="pb-url-input"
                          style={{ height: "24px", fontSize: "11px" }}
                          value={acc.thumbImage || ""}
                          onChange={(e) =>
                            updateAccessory(i, "thumbImage", e.target.value)
                          }
                          placeholder="Link ảnh nhỏ..."
                        />
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        marginTop: "10px",
                      }}
                    >
                      <input
                        className="pb-input-sm"
                        value={acc.buttonText}
                        onChange={(e) =>
                          updateAccessory(i, "buttonText", e.target.value)
                        }
                        placeholder="Nút (Buy Now)"
                      />
                      <input
                        className="pb-input-sm"
                        value={acc.buttonLink}
                        onChange={(e) =>
                          updateAccessory(i, "buttonLink", e.target.value)
                        }
                        placeholder="Link..."
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
            <button onClick={addAccessory} className="ab-add-btn">
              <FaPlus /> Thêm Phụ Kiện
            </button>
          </div>
        </div>

        {/* Cột Preview tự động dùng ảnh Thumb nếu có */}
        <div className="ab-live-preview" style={{ borderRadius: 0 }}>
          <h3 className="ab-preview-main-title">
            {section.title || "Comprehensive Accessory Upgrades"}
          </h3>
          <div className="ab-preview-grid">
            <div className="ab-preview-master">
              {activeAcc.image ? (
                <img
                  src={activeAcc.image}
                  alt=""
                  className="ab-master-img"
                  style={{ borderRadius: 0 }}
                />
              ) : (
                <div className="ab-master-empty">No Image</div>
              )}
              <h4 className="ab-master-title">
                {activeAcc.title || "Tên phụ kiện"}
              </h4>
              <p className="ab-master-desc">
                {activeAcc.description || "Mô tả phụ kiện..."}
              </p>
            </div>
            <div className="ab-preview-thumbnails">
              {accessories.map((acc, i) => (
                <div
                  key={acc.id}
                  className={`ab-thumb-card ${activeIndex === i ? "active" : ""}`}
                  style={{ borderRadius: 0 }}
                  onClick={() => setActiveIndex(i)}
                >
                  <div className="ab-thumb-title">
                    {acc.title || `Accessory ${i + 1}`}
                  </div>
                  <div className="ab-thumb-img-wrapper">
                    {/* Ưu tiên hiển thị ảnh Thumb trước */}
                    {acc.thumbImage || acc.image ? (
                      <img src={acc.thumbImage || acc.image} alt="" />
                    ) : (
                      <FaImage color="#555" size={30} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessoryBlock;
