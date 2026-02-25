import React, { useState, useRef } from "react";
import {
  FaTrash,
  FaPlus,
  FaImage,
  FaGripVertical,
  FaEye,
  FaVideo,
} from "react-icons/fa";
import "./AccessoryBlock.css";

const getMediaType = (url) => {
  if (!url) return "none";
  if (url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) || url.startsWith("data:video"))
    return "video";
  if (url.match(/(youtube\.com|youtu\.be)/i)) return "youtube";
  return "image";
};
const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const AccessoryBlock = ({ section, index, onUpdate, onDelete, currentLang = "vi" }) => {
  const fileInputRef = useRef(null);
  const [uploadState, setUploadState] = useState({ index: null, type: null });
  const [previewIndex, setPreviewIndex] = useState(0);

  const dragItem = useRef();
  const dragNode = useRef();

  const accessories = section.items || [];
  const layoutMode = section.layout || "master_detail";

  // Logic Key Động
  const langSuffix = `_${currentLang}`;
  const titleKey = `title${langSuffix}`;
  const accTitleKey = `title${langSuffix}`;
  const accDescKey = `description${langSuffix}`;
  const accBtnTextKey = `buttonText${langSuffix}`;

  const addAccessory = () => {
    const newAcc = [
      ...accessories,
      {
        id: Date.now(),
        titleColor: "#ffffff", // THÊM MÀU MẶC ĐỊNH CHO PHỤ KIỆN
        image: "",
        thumbImage: "",
        buttonText: "Buy Now",
        buttonLink: "#",
        showBuyNow: true,
      },
    ];
    onUpdate(index, "items", newAcc);
  };
  const updateAccessory = (accIndex, field, val) => {
    const newAcc = [...accessories];
    newAcc[accIndex][field] = val;
    onUpdate(index, "items", newAcc);
  };
  const removeAccessory = (accIndex) => {
    const newAcc = accessories.filter((_, i) => i !== accIndex);
    onUpdate(index, "items", newAcc);
    if (previewIndex >= newAcc.length)
      setPreviewIndex(Math.max(0, newAcc.length - 1));
  };

  const triggerUpload = (accIndex, type) => {
    setUploadState({ index: accIndex, type });
    fileInputRef.current.click();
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

  const handleDragStart = (e, idx) => {
    dragItem.current = idx;
    dragNode.current = e.currentTarget;
    setTimeout(() => {
      if (dragNode.current) dragNode.current.classList.add("dragging");
    }, 0);
  };
  const handleDragEnter = (e, targetIdx) => {
    e.preventDefault();
    e.stopPropagation();
    const dragIdx = dragItem.current;
    if (dragIdx === null || dragIdx === targetIdx) return;
    const newAcc = [...accessories];
    const draggedItem = newAcc[dragIdx];
    newAcc.splice(dragIdx, 1);
    newAcc.splice(targetIdx, 0, draggedItem);
    onUpdate(index, "items", newAcc);
    dragItem.current = targetIdx;
  };
  const handleDragEnd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragNode.current) dragNode.current.classList.remove("dragging");
    dragItem.current = null;
    dragNode.current = null;
  };

  const renderLivePreview = () => {
    // Lưu ý: Live Preview hiện tại chỉ hiển thị dữ liệu của ngôn ngữ đang chọn
    // hoặc fallback về key cũ nếu chưa có dữ liệu mới
    const activeAcc = accessories[previewIndex] || {};
    const hideBuyNow = section.hideBuyNow === true;
    const mediaPos = section.mediaPosition || "left";

    const renderMediaPreview = (url) => {
      const type = getMediaType(url);
      const ytId = type === "youtube" ? getYouTubeId(url) : null;
      if (type === "video")
        return (
          <video
            src={url}
            autoPlay
            muted
            loop
            playsInline
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        );
      if (type === "youtube" && ytId)
        return (
          <iframe
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1`}
            frameBorder="0"
            allowFullScreen
            style={{ width: "100%", height: "100%", pointerEvents: "none" }}
          ></iframe>
        );
      return (
        <img
          src={url}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      );
    };

    return (
      <div className="ab-live-preview">
        <h3
          className="ab-preview-main-title"
          style={{ color: section.titleColor || "#ffffff" }}
        >
          {section[titleKey] || section.title || "Accessory Upgrades..."}
        </h3>

        {layoutMode === "master_detail" ? (
          <div className="ab-preview-grid">
            <div className="ab-preview-master">
              {activeAcc.image ? (
                <img src={activeAcc.image} alt="" className="ab-master-img" />
              ) : (
                <div className="ab-master-empty">Chưa có Ảnh</div>
              )}
              {/* ĐỔI MÀU Ở DÒNG DƯỚI ĐÂY */}
              <h4
                className="ab-master-title"
                style={{ color: activeAcc.titleColor || "#ffffff" }}
              >
                {activeAcc[accTitleKey] || activeAcc.title || "Tên phụ kiện"}
              </h4>
              <p className="ab-master-desc">
                {activeAcc[accDescKey] || activeAcc.description || "Mô tả phụ kiện..."}
              </p>
              {!hideBuyNow &&
                activeAcc.showBuyNow !== false &&
                (activeAcc[accBtnTextKey] || activeAcc.buttonText) && (
                  <button className="ab-master-btn">
                    {activeAcc[accBtnTextKey] || activeAcc.buttonText}
                  </button>
                )}
            </div>
            <div className="ab-preview-thumbnails">
              {accessories.map((acc, i) => (
                <div
                  key={acc.id}
                  className={`ab-thumb-card ${previewIndex === i ? "active" : ""}`}
                  onClick={() => setPreviewIndex(i)}
                >
                  <div className="ab-thumb-title">
                    {acc[accTitleKey] || acc.title || `Accessory ${i + 1}`}
                  </div>
                  <div className="ab-thumb-img-wrapper">
                    {acc.thumbImage || acc.image ? (
                      <img src={acc.thumbImage || acc.image} alt="" />
                    ) : (
                      <FaImage color="#555" size={24} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="ab-preview-modern">
            <div
              className={`ab-modern-content ${mediaPos === "right" ? "row-reverse" : ""}`}
            >
              <div className="ab-modern-media">
                {activeAcc.image ? (
                  renderMediaPreview(activeAcc.image)
                ) : (
                  <div
                    style={{
                      display: "flex",
                      height: "100%",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#555",
                    }}
                  >
                    No Media
                  </div>
                )}
              </div>
              <div className="ab-modern-text">
                {/* ĐỔI MÀU Ở DÒNG DƯỚI ĐÂY */}
                <h4 style={{ color: activeAcc.titleColor || "#ffffff" }}>
                  {activeAcc[accTitleKey] || activeAcc.title || "Tên phụ kiện"}
                </h4>
                <p>{activeAcc[accDescKey] || activeAcc.description || "Mô tả..."}</p>
                {!hideBuyNow &&
                  activeAcc.showBuyNow !== false &&
                  (activeAcc[accBtnTextKey] || activeAcc.buttonText) && (
                    <button>{activeAcc[accBtnTextKey] || activeAcc.buttonText}</button>
                  )}
              </div>
            </div>
            <div className="ab-modern-nav">
              {accessories.map((a, i) => (
                <div
                  key={a.id}
                  className={`ab-modern-tab ${previewIndex === i ? "active" : ""}`}
                  onClick={() => setPreviewIndex(i)}
                >
                  {a[accTitleKey] || a.title}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pb-section-card accessory-block">
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
        accept="image/*"
      />

      <div className="pb-card-header" style={{ marginBottom: "20px" }}>
        <span className="pb-card-title">
          KHỐI #{index + 1}: ACCESSORY UPGRADES 
          <span style={{ marginLeft: '10px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: '#333' }}>{currentLang.toUpperCase()}</span>
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      <div
        className="ab-main-title-config"
        style={{
          background: "#f8fafc",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "20px",
          border: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "15px",
            alignItems: "flex-end",
            marginBottom: "15px",
          }}
        >
          <div style={{ flex: 1 }}>
            <span
              style={{ fontSize: "10px", color: "#64748b", fontWeight: "bold" }}
            >
              Tiêu đề khối ({currentLang.toUpperCase()})
            </span>
            <input
              className="pb-input large"
              style={{ margin: 0, width: "100%" }}
              value={section[titleKey] || ""}
              onChange={(e) => onUpdate(index, titleKey, e.target.value)}
              placeholder={currentLang === 'vi' ? "VD: Phụ kiện nâng cấp..." : "VD: Accessory Upgrades..."}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span
              style={{ fontSize: "10px", color: "#64748b", fontWeight: "bold" }}
            >
              Màu Tiêu đề chính
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "4px",
                  border: "1px solid #e2e8f0",
                  background: section.titleColor || "#ffffff",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <input
                  type="color"
                  style={{
                    opacity: 0,
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    cursor: "pointer",
                  }}
                  value={
                    /^#[0-9A-F]{6}$/i.test(section.titleColor)
                      ? section.titleColor
                      : "#ffffff"
                  }
                  onChange={(e) =>
                    onUpdate(index, "titleColor", e.target.value)
                  }
                />
              </div>
              <input
                className="pb-input"
                style={{
                  margin: 0,
                  fontSize: "11px",
                  padding: "4px 8px",
                  width: "120px",
                  height: "30px",
                }}
                value={section.titleColor || ""}
                onChange={(e) => onUpdate(index, "titleColor", e.target.value)}
                placeholder="#Hex or Gradient"
              />
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{ flex: 1 }}>
            <span
              style={{
                fontSize: "10px",
                color: "#0050b8",
                fontWeight: "bold",
                display: "block",
                marginBottom: "5px",
              }}
            >
              Giao diện hiển thị
            </span>
            <select
              className="pb-select-mini"
              style={{ width: "100%", height: "36px" }}
              value={layoutMode}
              onChange={(e) => onUpdate(index, "layout", e.target.value)}
            >
              <option value="master_detail">
                Giao diện Master-Detail (Bản cũ)
              </option>
              <option value="modern_tabs">Giao diện Tab Ngang (Bản mới)</option>
            </select>
          </div>
          {layoutMode === "modern_tabs" && (
            <div style={{ flex: 1 }}>
              <span
                style={{
                  fontSize: "10px",
                  color: "#e59934",
                  fontWeight: "bold",
                  display: "block",
                  marginBottom: "5px",
                }}
              >
                Hướng (Trái/Phải)
              </span>
              <select
                className="pb-select-mini"
                style={{ width: "100%", height: "36px" }}
                value={section.mediaPosition || "left"}
                onChange={(e) =>
                  onUpdate(index, "mediaPosition", e.target.value)
                }
              >
                <option value="left">Media Trái - Chữ Phải</option>
                <option value="right">Media Phải - Chữ Trái</option>
              </select>
            </div>
          )}
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              fontWeight: "bold",
              cursor: "pointer",
              color: "#10b981",
              flex: 1,
              marginTop: "15px",
            }}
          >
            <input
              type="checkbox"
              checked={section.hideBuyNow !== true}
              onChange={(e) => onUpdate(index, "hideBuyNow", !e.target.checked)}
              style={{ width: "16px", height: "16px" }}
            />
            Bật nút "Buy Now" toàn cục
          </label>
        </div>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label
          className="pb-label"
          style={{
            color: "#10b981",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <FaEye /> XEM TRƯỚC (LIVE PREVIEW)
        </label>
        {renderLivePreview()}
      </div>

      <label
        className="pb-label"
        style={{ color: "#e59934", display: "block", marginBottom: "15px" }}
      >
        DANH SÁCH PHỤ KIỆN
      </label>
      <div className="ab-items-grid">
        {accessories.map((acc, i) => (
          <div
            key={acc.id}
            className="ab-payload-card"
            draggable
            onDragStart={(e) => handleDragStart(e, i)}
            onDragEnter={(e) => handleDragEnter(e, i)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => e.preventDefault()}
          >
            <div className="ab-item-header">
              <div className="ab-drag-handle" title="Kéo thả">
                <FaGripVertical />
              </div>

              <div style={{ display: 'flex', gap: '15px', flex: 1, marginLeft: '5px' }}>
                
                {layoutMode === 'master_detail' ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                       <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 'bold' }}>ẢNH LỚN</span>
                       <div className="ab-payload-thumb" onClick={() => triggerUpload(i, "main")} style={{ width: '60px', height: '60px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {acc.image ? <img src={acc.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <FaImage color="#cbd5e1" size={24} />}
                       </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                       <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 'bold' }}>ẢNH THUMB</span>
                       <div className="ab-payload-thumb" onClick={() => triggerUpload(i, "thumb")} style={{ width: '60px', height: '60px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {acc.thumbImage ? <img src={acc.thumbImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <FaImage color="#cbd5e1" size={24} />}
                       </div>
                    </div>
                  </>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                     <span style={{ fontSize: '9px', color: '#0050b8', fontWeight: 'bold' }}>MEDIA (ẢNH/VIDEO)</span>
                     <div className="ab-payload-thumb" onClick={() => triggerUpload(i, "main")} style={{ width: '80px', height: '80px', border: '2px dashed #0050b8', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {acc.image ? (
                          getMediaType(acc.image) === 'video' ? <FaVideo color="#0050b8" size={24}/> : <img src={acc.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                        ) : <FaImage color="#cbd5e1" size={24} />}
                     </div>
                  </div>
                )}

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {/* --- KHU VỰC TÊN PHỤ KIỆN VÀ CHỌN MÀU KÉP --- */}
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                    }}
                  >
                    <input
                      className="pb-input"
                      style={{
                        flex: 1,
                        fontWeight: "600",
                        margin: 0,
                        padding: "6px 10px",
                      }}
                      value={acc[accTitleKey] || ""}
                      onChange={(e) =>
                        updateAccessory(i, accTitleKey, e.target.value)
                      }
                      placeholder="Tên Phụ kiện..."
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <div
                        style={{
                          width: "26px",
                          height: "26px",
                          borderRadius: "4px",
                          border: "1px solid #e2e8f0",
                          background: acc.titleColor || "#ffffff",
                          position: "relative",
                          overflow: "hidden",
                          flexShrink: 0,
                        }}
                      >
                        <input
                          type="color"
                          style={{
                            opacity: 0,
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            cursor: "pointer",
                          }}
                          value={
                            /^#[0-9A-F]{6}$/i.test(acc.titleColor)
                              ? acc.titleColor
                              : "#ffffff"
                          }
                          onChange={(e) =>
                            updateAccessory(i, "titleColor", e.target.value)
                          }
                        />
                      </div>
                      <input
                        className="pb-input"
                        style={{
                          margin: 0,
                          fontSize: "11px",
                          padding: "4px 8px",
                          width: "90px",
                          height: "26px",
                        }}
                        value={acc.titleColor || ""}
                        onChange={(e) =>
                          updateAccessory(i, "titleColor", e.target.value)
                        }
                        placeholder="Màu chữ..."
                      />
                    </div>
                  </div>

                  <input
                    className="pb-input"
                    style={{ fontSize: "11px", margin: 0, padding: "6px 10px" }}
                    value={acc.image}
                    onChange={(e) =>
                      updateAccessory(i, "image", e.target.value)
                    }
                    placeholder={
                      layoutMode === "modern_tabs"
                        ? "Link Media (Ảnh hoặc Video)..."
                        : "Link ảnh lớn..."
                    }
                  />

                  {layoutMode === "master_detail" && (
                    <input
                      className="pb-input"
                      style={{
                        fontSize: "11px",
                        margin: 0,
                        padding: "6px 10px",
                      }}
                      value={acc.thumbImage}
                      onChange={(e) =>
                        updateAccessory(i, "thumbImage", e.target.value)
                      }
                      placeholder="Link ảnh nhỏ..."
                    />
                  )}
                </div>
              </div>
              <button
                className="ab-remove-btn"
                onClick={() => removeAccessory(i)}
              >
                <FaTrash size={14} />
              </button>
            </div>

            <textarea
              className="pb-textarea"
              value={acc[accDescKey] || ""}
              onChange={(e) =>
                updateAccessory(i, accDescKey, e.target.value)
              }
              placeholder="Mô tả..."
              rows="2"
              style={{ marginBottom: "10px", fontSize: "12px", padding: "8px" }}
            />

            {section.hideBuyNow !== true && (
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  background: "#f8fafc",
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "11px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    flexShrink: 0,
                    color: "#0050b8",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={acc.showBuyNow !== false}
                    onChange={(e) =>
                      updateAccessory(i, "showBuyNow", e.target.checked)
                    }
                  />
                  Nút Mua
                </label>
                {acc.showBuyNow !== false && (
                  <>
                    <input
                      className="pb-input-sm"
                      style={{ margin: 0, width: "90px" }}
                      value={acc[accBtnTextKey] || ""}
                      onChange={(e) =>
                        updateAccessory(i, accBtnTextKey, e.target.value)
                      }
                      placeholder="Tên nút..."
                    />
                    <input
                      className="pb-input-sm"
                      style={{ margin: 0, flex: 1 }}
                      value={acc.buttonLink || "#"}
                      onChange={(e) =>
                        updateAccessory(i, "buttonLink", e.target.value)
                      }
                      placeholder="Link..."
                    />
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        className="fb-add-item-mini"
        onClick={addAccessory}
        style={{ marginTop: "20px", minHeight: "50px" }}
      >
        <FaPlus size={12} /> Thêm Phụ Kiện Mới
      </button>
    </div>
  );
};

export default AccessoryBlock;
