import React, { useState, useRef } from "react";
import {
  FaTrash,
  FaCloudUploadAlt,
  FaPlus,
  FaVideo,
  FaGripVertical,
  FaImage,
} from "react-icons/fa";
import { getMediaType } from "../MediaHelper";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./FeatureBlock.css";

const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const FeatureBlock = ({ section, index, onUpdate, onDelete, onUpload, currentLang = "vi" }) => {
  const mediaType = getMediaType(section.image);
  const fileInputRef = useRef(null);
  const [uploadContext, setUploadContext] = useState(null);

  // --- REFS CHO KÉO THẢ SẢN PHẨM ---
  const dragProductItem = useRef();
  const dragProductNode = useRef();

  // Logic Key Động
  const langSuffix = `_${currentLang}`;
  const headerTitleKey = `headerTitle${langSuffix}`;
  const headerDescKey = `headerDesc${langSuffix}`;
  const relatedDescKey = `relatedDesc${langSuffix}`;
  const titleKey = `title${langSuffix}`;
  const descKey = `description${langSuffix}`;

  // Logic cảnh báo thiếu dịch
  const isMissingCurrent = currentLang === 'en'
    ? ((!!section.headerTitle_vi && !section.headerTitle_en) || (!!section.headerDesc_vi && !section.headerDesc_en))
    : ((!!section.headerTitle_en && !section.headerTitle_vi) || (!!section.headerDesc_en && !section.headerDesc_vi));

  const triggerInternalUpload = (type, idx) => {
    setUploadContext({ type, idx });
    fileInputRef.current.click();
  };

  const handleInternalFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (uploadContext?.type === "product") {
        handleUpdateProduct(uploadContext.idx, "image", reader.result);
      } else if (uploadContext?.type === "extraImage") {
        handleUpdateExtraImage(uploadContext.idx, "image", reader.result);
      } else if (uploadContext?.type === "headerFeature") {
        // THÊM DÒNG NÀY
        handleUpdateHeaderFeature(uploadContext.idx, "image", reader.result);
      }
      e.target.value = null;
      setUploadContext(null);
    };
    reader.readAsDataURL(file);
  };

  // --- 1. XỬ LÝ TIÊU ĐỀ PHỤ NGOÀI MEDIA ---
  const handleAddHeaderFeature = () => {
    const newFeature = {
      id: Date.now(),
      title: "Tiêu đề phụ",
      description: "Mô tả...",
    };
    const updatedFeatures = [...(section.headerFeatures || []), newFeature];
    onUpdate(index, "headerFeatures", updatedFeatures);
  };
  const handleUpdateHeaderFeature = (idx, field, value) => {
    const updatedFeatures = [...(section.headerFeatures || [])];
    updatedFeatures[idx][field] = value;
    onUpdate(index, "headerFeatures", updatedFeatures);
  };
  const handleRemoveHeaderFeature = (idx) => {
    const updatedFeatures = (section.headerFeatures || []).filter(
      (_, i) => i !== idx,
    );
    onUpdate(index, "headerFeatures", updatedFeatures);
  };

  // --- 2. XỬ LÝ LƯỚI ICON ĐÈ LÊN MEDIA ---
  const handleAddExtraImage = () => {
    const newImage = {
      id: Date.now(),
      image: "",
      title: "55 mins",
      description: "Max Flight Time",
    };
    const updatedImages = [...(section.extraImages || []), newImage];
    onUpdate(index, "extraImages", updatedImages);
  };
  const handleUpdateExtraImage = (imgIndex, field, value) => {
    const updatedImages = [...(section.extraImages || [])];
    updatedImages[imgIndex] = { ...updatedImages[imgIndex], [field]: value };
    onUpdate(index, "extraImages", updatedImages);
  };
  const handleRemoveExtraImage = (imgIndex) => {
    const updatedImages = (section.extraImages || []).filter(
      (_, i) => i !== imgIndex,
    );
    onUpdate(index, "extraImages", updatedImages);
  };

  // --- 3. XỬ LÝ THÔNG SỐ TỰ DO ĐÈ LÊN MEDIA (9 VỊ TRÍ) - ĐƯỢC MANG TRỞ LẠI ---
  const handleAddItem = () => {
    const newItem = {
      id: Date.now(),
      title: "Thông số mới",
      description: "Mô tả ngắn...",
      position: "center",
      color: "#ffffff",
    };
    const updatedItems = [...(section.items || []), newItem];
    onUpdate(index, "items", updatedItems);
  };
  const handleUpdateItem = (itemIndex, field, value) => {
    const updatedItems = [...(section.items || [])];
    updatedItems[itemIndex] = { ...updatedItems[itemIndex], [field]: value };
    onUpdate(index, "items", updatedItems);
  };
  const handleRemoveItem = (itemIndex) => {
    const updatedItems = (section.items || []).filter(
      (_, i) => i !== itemIndex,
    );
    onUpdate(index, "items", updatedItems);
  };

  // --- 4. XỬ LÝ SẢN PHẨM LIÊN QUAN ---
  const handleAddProduct = () => {
    const newProd = {
      id: Date.now(),
      title: "Tên sản phẩm",
      description: "Mô tả...",
      image: "",
      link: "#",
    };
    const updatedProds = [...(section.relatedProducts || []), newProd];
    onUpdate(index, "relatedProducts", updatedProds);
  };
  const handleUpdateProduct = (pIdx, field, value) => {
    const updatedProds = [...(section.relatedProducts || [])];
    updatedProds[pIdx] = { ...updatedProds[pIdx], [field]: value };
    onUpdate(index, "relatedProducts", updatedProds);
  };
  const handleRemoveProduct = (pIdx) => {
    const updatedProds = (section.relatedProducts || []).filter(
      (_, i) => i !== pIdx,
    );
    onUpdate(index, "relatedProducts", updatedProds);
  };
  // Hàm di chuyển sản phẩm (trượt trái/phải)
  const handleMoveProduct = (pIdx, direction) => {
    const prods = [...(section.relatedProducts || [])];
    // Chặn nếu đã ở ngoài cùng
    if (pIdx + direction < 0 || pIdx + direction >= prods.length) return;
    
    // Đảo vị trí 2 phần tử
    const temp = prods[pIdx];
    prods[pIdx] = prods[pIdx + direction];
    prods[pIdx + direction] = temp;
    
    onUpdate(index, "relatedProducts", prods);
  };
  
  // HÀM BẮT ĐẦU KÉO
  const handleProductDragStart = (e, index) => {
    dragProductItem.current = index;
    dragProductNode.current = e.currentTarget;
    // Thêm class 'dragging' sau 1 tích tắc để tạo hiệu ứng mờ
    setTimeout(() => {
        if(dragProductNode.current) dragProductNode.current.classList.add('dragging');
    }, 0);
  };

  // HÀM LIVE SWAP (Đổi chỗ ngay khi lướt qua)
  const handleProductDragEnter = (e, targetIndex) => {
    // Chặn các sự kiện không cần thiết
    e.preventDefault();
    e.stopPropagation();

    const dragIndex = dragProductItem.current;
    // Nếu vị trí không đổi thì không làm gì
    if (dragIndex === null || dragIndex === targetIndex) return;

    // Thực hiện đổi chỗ trong mảng
    const newProds = [...(section.relatedProducts || [])];
    const draggedItemContent = newProds[dragIndex];
    newProds.splice(dragIndex, 1); // Xóa ở vị trí cũ
    newProds.splice(targetIndex, 0, draggedItemContent); // Chèn vào vị trí mới

    // Cập nhật state ngay lập tức
    onUpdate(index, "relatedProducts", newProds);
    
    // Cập nhật lại vị trí index hiện tại của item đang cầm
    dragProductItem.current = targetIndex;
  };

  // HÀM KẾT THÚC KÉO
  const handleProductDragEnd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if(dragProductNode.current) dragProductNode.current.classList.remove('dragging');
    dragProductItem.current = null;
    dragProductNode.current = null;
  };


  // --- HELPER BỘ CHỌN VỊ TRÍ ---
  const renderPositionPicker = (currentPosition, onSelect) => {
    const positions = [
      "top-left",
      "top-center",
      "top-right",
      "mid-left",
      "center",
      "mid-right",
      "bottom-left",
      "bottom-center",
      "bottom-right",
    ];
    const icons = ["↖", "↑", "↗", "←", "•", "→", "↙", "↓", "↘"];
    return (
      <div className="fb-position-picker">
        {positions.map((pos, i) => (
          <button
            key={pos}
            className={`pos-btn ${currentPosition === pos ? "active" : ""}`}
            onClick={() => onSelect(pos)}
            title={pos.replace("-", " ")}
          >
            {icons[i]}
          </button>
        ))}
      </div>
    );
  };

  // --- LIVE PREVIEW ---
  const renderLivePreview = () => {
    const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;
    const headerPos = section.headerPos || "top";
    const titleColor = section.headerTitleColor || "#000000";
    const isSplit = section.headerLayout === "split";
    const hasFeatures = section.headerFeatures?.length > 0;

    const headerContent = (
      <div
        className="fb-preview-header"
        style={{
          display: isSplit ? "flex" : "block",
          textAlign: isSplit ? "left" : "center",
          gap: isSplit ? "20px" : "0",
          alignItems: isSplit && !hasFeatures ? "center" : "flex-start",
          marginBottom: headerPos === "top" ? "15px" : "0",
          marginTop: headerPos === "bottom" ? "15px" : "0",
        }}
      >
        {isSplit && !hasFeatures ? (
          <>
            {(section[headerTitleKey] || section.headerTitle) && (
              <h3
                style={{
                  flex: 1,
                  color: titleColor,
                  fontSize: "18px",
                  margin: 0,
                }}
              >
                {section[headerTitleKey] || section.headerTitle}
              </h3>
            )}
            {(section[headerDescKey] || section.headerDesc) && (
              <div
                style={{
                  flex: 1.5,
                  fontSize: "12px",
                  color: "#666",
                  margin: 0,
                }}
                dangerouslySetInnerHTML={{ __html: section[headerDescKey] || section.headerDesc }}
              />
            )}
          </>
        ) : (
          <>
            <div style={{ flex: 1 }}>
              {(section[headerTitleKey] || section.headerTitle) && (
                <h3
                  style={{
                    color: titleColor,
                    fontSize: "18px",
                    margin: "0 0 10px 0",
                  }}
                >
                  {section[headerTitleKey] || section.headerTitle}
                </h3>
              )}
              {(section[headerDescKey] || section.headerDesc) && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#666",
                    margin: "0 0 15px 0",
                  }}
                  dangerouslySetInnerHTML={{ __html: section[headerDescKey] || section.headerDesc }}
                />
              )}
            </div>
            {hasFeatures && (
              <div
                style={{
                  flex: 1.5,
                  display: "grid",
                  gridTemplateColumns: `repeat(${section.headerFeaturesGridCols || 2}, 1fr)`,
                  gap: "10px",
                }}
              >
                {section.headerFeatures.map((hf) => (
                  <div
                    key={hf.id}
                    style={{ textAlign: "center" }}
                  >
                    {hf.image && (
                      <img
                        src={hf.image}
                        alt=""
                        style={{
                          height: "24px",
                          margin: "0 auto 5px auto",
                          display: "block",
                        }}
                      />
                    )}
                    <strong style={{ fontSize: "12px", display: "block" }}>
                      {hf[titleKey] || hf.title}
                    </strong>
                    <span style={{ fontSize: "10px", color: "#888" }}>
                      {hf[descKey] || hf.description}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        {headerPos === "top" && headerContent}

        <div className="fb-live-preview-container">
          <div className="fb-media-render">
            {mediaType === "video" && (
              <video src={section.image} autoPlay muted loop playsInline />
            )}
            {mediaType === "youtube" && ytId && (
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0`}
                frameBorder="0"
                allowFullScreen
              ></iframe>
            )}
            {mediaType === "image" && <img src={section.image} alt="" />}
            {mediaType === "none" && (
              <div className="fb-empty-state-media">Chưa có Media Nền</div>
            )}
          </div>

          <div className="fb-preview-overlay">
            {/* Render Grid Icon */}
            <div
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
                alignItems: "center",
                justifyContent: "center",
                position: "absolute",
                top: 0,
                left: 0,
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${section.iconGridCols || 4}, 1fr)`,
                  gap: "15px",
                  width: "80%",
                }}
              >
                {section.extraImages?.map((img) => (
                  <div
                    key={img.id}
                    style={{ textAlign: "center", color: "#fff" }}
                  >
                    {img.image && (
                      <img
                        src={img.image}
                        alt=""
                        style={{
                          height: "30px",
                          margin: "0 auto 5px auto",
                          filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.8))",
                        }}
                      />
                    )}
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: "bold",
                        textShadow: "0 2px 4px rgba(0,0,0,0.8)",
                      }}
                    >
                      {img[titleKey] || img.title}
                    </div>
                    <div
                      style={{
                        fontSize: "9px",
                        opacity: 0.8,
                        textShadow: "0 2px 4px rgba(0,0,0,0.8)",
                      }}
                    >
                      {img[descKey] || img.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Render Thông số tự do (9 vị trí) */}
            <div
              style={{
                position: "absolute",
                top: `${section.overlayGapY ?? 8}%`,
                bottom: `${section.overlayGapY ?? 8}%`,
                left: `${section.overlayGapX ?? 8}%`,
                right: `${section.overlayGapX ?? 8}%`,
                pointerEvents: "none",
              }}
            >
              {section.items?.map((item) => (
                <div
                  key={item.id}
                  className={`fb-preview-item pos-${item.position}`}
                  style={{ color: item.color || "#ffffff" }}
                >
                  <span className="fb-preview-title">{item[titleKey] || item.title}</span>
                  <span className="fb-preview-desc">{item[descKey] || item.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {headerPos === "bottom" && headerContent}
      </div>
    );
  };

  return (
    <div className="pb-section-card feature-block" style={{ border: isMissingCurrent ? '1px solid #ef4444' : '1px solid #e2e8f0' }}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleInternalFileUpload}
        accept="image/*"
      />

      <div className="pb-card-header" style={{ marginBottom: "20px" }}>
        <span className="pb-card-title">
          KHỐI #{index + 1}: HERO FEATURE & PAYLOADS
          <span style={{ marginLeft: '10px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: '#333' }}>{currentLang.toUpperCase()}</span>
          {isMissingCurrent && <span style={{ color: '#ef4444', fontSize: '11px', marginLeft: '10px', fontWeight: 'bold' }}>⚠️ Thiếu dịch</span>}
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      {/* NỘI DUNG NGOÀI */}
      <div className="fb-external-content">
        <div style={{ display: "flex", gap: "15px", marginBottom: "15px" }}>
          <div
            className="fb-section-header-tool"
            style={{ flex: 1, margin: 0 }}
          >
            <label className="pb-label">VỊ TRÍ NỘI DUNG</label>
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
          <div
            className="fb-section-header-tool"
            style={{ flex: 1, margin: 0 }}
          >
            <label className="pb-label" style={{ color: "#e59934" }}>
              BỐ CỤC (LAYOUT)
            </label>
            <select
              className="pb-select-mini"
              value={section.headerLayout || "center"}
              onChange={(e) => onUpdate(index, "headerLayout", e.target.value)}
            >
              <option value="center">Căn giữa (Mặc định)</option>
              <option value="split">Chia 2 cột (Trái/Phải)</option>
            </select>
          </div>
          <div
            className="fb-section-header-tool"
            style={{ flex: 1, margin: 0 }}
          >
            <label className="pb-label" style={{ color: "#2ecc71" }}>
              KÍCH THƯỚC MEDIA
            </label>
            <select
              className="pb-select-mini"
              value={section.isFullWidth ? "true" : "false"}
              onChange={(e) =>
                onUpdate(index, "isFullWidth", e.target.value === "true")
              }
            >
              <option value="false">Thu gọn (Bo góc)</option>
              <option value="true">Tràn viền (100% Width)</option>
            </select>
          </div>
        </div>

        {section.headerPos !== "none" && (
          <div className="fb-external-inputs">
            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <input
                className="pb-input large"
                style={{ flex: 1, margin: 0 }}
                value={section[headerTitleKey] || ""}
                onChange={(e) => onUpdate(index, headerTitleKey, e.target.value)}
                placeholder={currentLang === 'vi' ? "Tiêu đề chính lớn..." : "Main Title..."}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{ fontSize: "9px", color: "#64748b" }}>Màu chữ / Gradient</span>
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <div style={{ width: "30px", height: "30px", borderRadius: "4px", border: "1px solid #e2e8f0", background: section.headerTitleColor || "#ffffff", position: "relative", overflow: "hidden", flexShrink: 0 }}>
                    <input
                      type="color"
                      style={{ opacity: 0, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", cursor: "pointer" }}
                      value={/^#[0-9A-F]{6}$/i.test(section.headerTitleColor) ? section.headerTitleColor : "#ffffff"}
                      onChange={(e) => onUpdate(index, "headerTitleColor", e.target.value)}
                    />
                  </div>
                <input
                    className="pb-input"
                    style={{ margin: 0, fontSize: "11px", padding: "4px 8px", width: "140px", height: "30px" }}
                    value={section.headerTitleColor || ""}
                    onChange={(e) => onUpdate(index, "headerTitleColor", e.target.value)}
                    placeholder="#Hex or Gradient..."
                    title="Nhập mã màu Hex hoặc linear-gradient(...)"
                  />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "15px", backgroundColor: "#fff" }}>
              <ReactQuill
                key={headerDescKey}
                theme="snow"
                value={section[headerDescKey] || ""}
                onChange={(content) => onUpdate(index, headerDescKey, content)}
                placeholder={currentLang === 'vi' ? "Nhập mô tả chính..." : "Main description..."}
              />
            </div>

            <div
              style={{
                marginTop: "15px",
                padding: "15px",
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <label className="pb-label">
                  CÁC TIÊU ĐỀ PHỤ / THÔNG SỐ BÊN DƯỚI ({currentLang.toUpperCase()})
                </label>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: "#64748b",
                    }}
                  >
                    Số cột:
                  </span>
                  <select
                    className="pb-select-mini"
                    style={{ minWidth: "60px" }}
                    value={section.headerFeaturesGridCols || 2}
                    onChange={(e) =>
                      onUpdate(
                        index,
                        "headerFeaturesGridCols",
                        parseInt(e.target.value),
                      )
                    }
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                    <option value={5}>5</option>
                    <option value={6}>6</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "15px",
                  marginTop: "10px",
                }}
              >
                {section.headerFeatures?.map((hf, idx) => (
                  <div
                    key={hf.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "5px",
                      padding: "10px",
                      background: "#f8fafc",
                      border: "1px dashed #cbd5e1",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "flex-start",
                      }}
                    >
                      {/* Nút Upload Ảnh/Icon */}
                      <div
                        className="fb-upload-box-small"
                        onClick={() =>
                          triggerInternalUpload("headerFeature", idx)
                        }
                        style={{
                          backgroundImage: hf.image ? `url(${hf.image})` : "none",
                          width: "40px",
                          height: "40px",
                          flexShrink: 0,
                        }}
                      >
                        {!hf.image && (
                          <span style={{ fontSize: "9px" }}>+ Icon</span>
                        )}
                      </div>

                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          gap: "5px",
                        }}
                      >
                        <input
                          className="pb-input"
                          style={{
                            margin: 0,
                            fontWeight: "bold",
                            padding: "6px 10px",
                          }}
                          value={hf[titleKey] || ""}
                          onChange={(e) =>
                            handleUpdateHeaderFeature(
                              idx,
                              titleKey,
                              e.target.value,
                            )
                          }
                          placeholder={currentLang === 'vi' ? "Tiêu đề phụ..." : "Sub title..."}
                        />
                        <input
                          className="pb-input"
                          style={{
                            margin: 0,
                            fontSize: "11px",
                            padding: "6px 10px",
                          }}
                          value={hf.image || ""}
                          onChange={(e) =>
                            handleUpdateHeaderFeature(
                              idx,
                              "image",
                              e.target.value,
                            )
                          }
                          placeholder="Hoặc dán link icon..."
                        />
                      </div>

                      <button
                        className="fb-remove-btn"
                        onClick={() => handleRemoveHeaderFeature(idx)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                    <textarea
                      className="pb-textarea"
                      style={{ margin: 0, fontSize: "11px" }}
                      rows="2"
                      value={hf[descKey] || ""}
                      onChange={(e) =>
                        handleUpdateHeaderFeature(
                          idx,
                          descKey,
                          e.target.value,
                        )
                      }
                      placeholder={currentLang === 'vi' ? "Mô tả phụ..." : "Sub description..."}
                    />
                  </div>
                ))}
              </div>
              <button
                className="fb-add-item-mini"
                onClick={handleAddHeaderFeature}
                style={{
                  minHeight: "40px",
                  padding: "10px",
                  marginTop: "15px",
                }}
              >
                <FaPlus size={12} /> Thêm thông số phụ
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MEDIA NỀN */}
      <div className="fb-media-control">
        <div className="fb-section-header-tool">
          <label className="pb-label">MEDIA NỀN & PREVIEW TRỰC TIẾP</label>
        </div>
        <div className="fb-bg-wrapper">
          {renderLivePreview()}
          <div className="fb-sidebar-controls">
            <button
              className="pb-upload-btn-block"
              onClick={() => onUpload(index)}
            >
              <FaCloudUploadAlt size={16} style={{ marginRight: "5px" }} />{" "}
              Upload Nền (Main)
            </button>
            <input
              className="pb-input"
              value={section.image || ""}
              onChange={(e) => onUpdate(index, "image", e.target.value)}
              placeholder="Hoặc dán link ảnh/video..."
              style={{ marginTop: "15px" }}
            />
            <div
              style={{
                marginTop: "25px",
                padding: "15px",
                background: "#f1f5f9",
                borderRadius: "8px",
              }}
            >
              <label
                className="pb-label"
                style={{ marginBottom: "10px", display: "block" }}
              >
                KHOẢNG CÁCH LỀ CHO THÔNG SỐ TỰ DO (%)
              </label>
              <div style={{ display: "flex", gap: "10px" }}>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: "10px", color: "#64748b" }}>
                    Ngang
                  </span>
                  <input
                    type="number"
                    className="pb-input-sm"
                    value={section.overlayGapX ?? 8}
                    onChange={(e) =>
                      onUpdate(
                        index,
                        "overlayGapX",
                        parseInt(e.target.value) || 0,
                      )
                    }
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: "10px", color: "#64748b" }}>
                    Dọc
                  </span>
                  <input
                    type="number"
                    className="pb-input-sm"
                    value={section.overlayGapY ?? 8}
                    onChange={(e) =>
                      onUpdate(
                        index,
                        "overlayGapY",
                        parseInt(e.target.value) || 0,
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LƯỚI ICON ĐÈ LÊN MEDIA */}
      <div className="fb-overlay-control">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <label className="pb-label">1. LƯỚI ICON NẰM GIỮA MEDIA ({currentLang.toUpperCase()})</label>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{ fontSize: "12px", fontWeight: "bold", color: "#64748b" }}
            >
              Số cột:
            </span>
            <select
              className="pb-select-mini"
              style={{ minWidth: "60px" }}
              value={section.iconGridCols || 4}
              onChange={(e) =>
                onUpdate(index, "iconGridCols", parseInt(e.target.value))
              }
            >
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
              <option value={6}>6</option>
            </select>
          </div>
        </div>
        <div className="fb-items-grid">
          {section.extraImages?.map((img, idx) => (
            <div key={img.id} className="fb-item-card">
              <div
                className="fb-item-header"
                style={{ alignItems: "center", marginBottom: "10px" }}
              >
                <div className="fb-media-label-group">
                  <div
                    className="fb-upload-box-small"
                    onClick={() => triggerInternalUpload("extraImage", idx)}
                    style={{
                      backgroundImage: img.image ? `url(${img.image})` : "none",
                    }}
                  >
                    {!img.image && <span>+ Icon</span>}
                  </div>
                </div>
                <button
                  className="fb-remove-btn"
                  onClick={() => handleRemoveExtraImage(idx)}
                >
                  <FaTrash />
                </button>
              </div>
              <input
                className="pb-input"
                value={img.image || ""}
                onChange={(e) =>
                  handleUpdateExtraImage(idx, "image", e.target.value)
                }
                placeholder="Link Icon (SVG/PNG)..."
                style={{ fontSize: "11px", marginBottom: "5px" }}
              />
              <input
                className="pb-input"
                value={img[titleKey] || ""}
                onChange={(e) =>
                  handleUpdateExtraImage(idx, titleKey, e.target.value)
                }
                placeholder={currentLang === 'vi' ? "Tiêu đề (VD: 55 mins)" : "Title..."}
                style={{ fontWeight: "bold", marginBottom: "5px" }}
              />
              <input
                className="pb-input"
                value={img[descKey] || ""}
                onChange={(e) =>
                  handleUpdateExtraImage(idx, descKey, e.target.value)
                }
                placeholder={currentLang === 'vi' ? "Mô tả (VD: Max Flight Time)" : "Description..."}
                style={{ fontSize: "11px", marginBottom: 0 }}
              />
            </div>
          ))}
        </div>
        <button
          className="fb-add-item-mini"
          onClick={handleAddExtraImage}
          style={{ marginTop: "15px", minHeight: "60px" }}
        >
          <FaPlus size={12} /> Thêm Icon vào lưới
        </button>
      </div>

      {/* THÔNG SỐ TỰ DO ĐÈ LÊN MEDIA (9 VỊ TRÍ) */}
      <div
        className="fb-overlay-control"
        style={{ borderTop: "4px solid #e2e8f0" }}
      >
        <label
          className="pb-label"
          style={{ display: "block", marginBottom: "15px" }}
        >
          2. THÔNG SỐ TỰ DO ĐÈ LÊN MEDIA (9 VỊ TRÍ GÓC) ({currentLang.toUpperCase()})
        </label>
        <div className="fb-items-grid">
          {section.items?.map((item, idx) => (
            <div
              key={item.id}
              className="fb-item-card"
              style={{ borderColor: "#bbf7d0", backgroundColor: "#f0fdf4" }}
            >
              <div className="fb-item-header">
                <input
                  className="pb-input"
                  style={{ flex: 1, fontWeight: "600", borderColor: "#86efac" }}
                  value={item[titleKey] || ""}
                  onChange={(e) =>
                    handleUpdateItem(idx, titleKey, e.target.value)
                  }
                  placeholder={currentLang === 'vi' ? "Tiêu đề..." : "Title..."}
                />
                <div style={{ display: "flex", alignItems: "center", gap: "5px", marginLeft: "10px" }}>
                  <div style={{ width: "24px", height: "24px", borderRadius: "4px", border: "1px solid #e2e8f0", background: item.color || "#ffffff", position: "relative", overflow: "hidden", flexShrink: 0 }}>
                    <input
                      type="color"
                      style={{ opacity: 0, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", cursor: "pointer" }}
                      value={/^#[0-9A-F]{6}$/i.test(item.color) ? item.color : "#ffffff"}
                      onChange={(e) => handleUpdateItem(idx, "color", e.target.value)}
                    />
                  </div>
                  <input
                    className="pb-input"
                    style={{ margin: 0, fontSize: "11px", padding: "2px 5px", width: "80px", height: "24px" }}
                    value={item.color || ""}
                    onChange={(e) => handleUpdateItem(idx, "color", e.target.value)}
                    placeholder="Color..."
                  />
                </div>
                <button
                  className="fb-remove-btn"
                  onClick={() => handleRemoveItem(idx)}
                  style={{ marginLeft: "10px", color: "#ef4444" }}
                >
                  <FaTrash />
                </button>
              </div>
              <input
                className="pb-input"
                style={{ borderColor: "#86efac" }}
                value={item[descKey] || ""}
                onChange={(e) =>
                  handleUpdateItem(idx, descKey, e.target.value)
                }
                placeholder={currentLang === 'vi' ? "Mô tả ngắn..." : "Short description..."}
              />
              <div className="fb-item-meta">
                <span className="fb-label-small" style={{ color: "#166534" }}>
                  Vị trí trên ảnh:
                </span>
                {renderPositionPicker(item.position, (pos) =>
                  handleUpdateItem(idx, "position", pos),
                )}
              </div>
            </div>
          ))}
        </div>
        <button
          className="fb-add-item-mini"
          onClick={handleAddItem}
          style={{
            marginTop: "15px",
            borderColor: "#86efac",
            color: "#16a34a",
          }}
        >
          <FaPlus size={12} /> Thêm Thông số 9 vị trí
        </button>
      </div>

      {/* --- PHẦN 6: SẢN PHẨM / PAYLOAD LIÊN QUAN --- */}
      <div className="fb-related-products">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <label className="pb-label">CÁC SẢN PHẨM / PAYLOAD LIÊN QUAN ({currentLang.toUpperCase()})</label>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{ fontSize: "12px", fontWeight: "bold", color: "#64748b" }}
            >
              Số cột hiển thị:
            </span>
            <select
              className="pb-select-mini"
              style={{ minWidth: "60px" }}
              value={section.relatedGridCols || 2}
              onChange={(e) =>
                onUpdate(index, "relatedGridCols", parseInt(e.target.value))
              }
            >
              <option value={1}>1 Cột</option>
              <option value={2}>2 Cột</option>
              <option value={3}>3 Cột</option>
              <option value={4}>4 Cột</option>
            </select>
          </div>
        </div>

        <textarea
          className="pb-textarea"
          value={section[relatedDescKey] || ""}
          onChange={(e) => onUpdate(index, relatedDescKey, e.target.value)}
          placeholder={currentLang === 'vi' ? "Mô tả chung cho nhóm sản phẩm liên quan (tùy chọn)..." : "Related products description..."}
          rows="2"
          style={{ marginBottom: "20px" }}
        />
        <div className="fb-items-grid">
          {section.relatedProducts?.map((prod, pIdx) => (
            <div 
              key={prod.id} 
              className="fb-payload-card"
              draggable
              onDragStart={(e) => handleProductDragStart(e, pIdx)}
              onDragEnter={(e) => handleProductDragEnter(e, pIdx)}
              onDragEnd={handleProductDragEnd}
              onDragOver={(e) => e.preventDefault()}
            >
              <div
                className="fb-item-header"
                style={{ marginBottom: "15px", alignItems: "flex-start" }}
              >
                {/* Khu vực Thumbnail & Inputs */}
                <div style={{ display: "flex", gap: "10px", flex: 1 }}>
                  <div
                    className="fb-payload-thumb"
                    onClick={() => triggerInternalUpload("product", pIdx)}
                    style={{
                      cursor: "pointer",
                      flexShrink: 0,
                      width: "60px",
                      height: "60px",
                    }}
                    title="Click tải ảnh từ máy"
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
                      <FaImage color="#cbd5e1" size={24} />
                    )}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <input
                      className="pb-input"
                      style={{
                        fontWeight: "600",
                        margin: 0,
                        padding: "6px 10px",
                      }}
                      value={prod[titleKey] || ""}
                      onChange={(e) =>
                        handleUpdateProduct(pIdx, titleKey, e.target.value)
                      }
                      placeholder={currentLang === 'vi' ? "Tên Sản phẩm..." : "Product Name..."}
                    />

                    {/* ĐÃ TRẢ LẠI Ô NHẬP LINK ẢNH VÀO ĐÂY */}
                    <input
                      className="pb-input"
                      style={{
                        fontSize: "11px",
                        margin: 0,
                        padding: "6px 10px",
                        color: "#0050b8",
                        backgroundColor: "#f8fafc",
                      }}
                      value={prod.image}
                      onChange={(e) =>
                        handleUpdateProduct(pIdx, "image", e.target.value)
                      }
                      placeholder="Hoặc dán link ảnh vào đây..."
                    />
                  </div>
                </div>

                {/* Khu vực Nút bấm: Kéo trái, Kéo phải, Xóa */}
                <div
                  style={{ display: "flex", gap: "2px", marginLeft: "10px" }}
                >
                  <div className="fb-drag-handle" title="Kéo để sắp xếp">
                    <FaGripVertical />
                  </div>
                  <button
                    className="fb-remove-btn"
                    onClick={() => handleRemoveProduct(pIdx)}
                    style={{ padding: "5px", color: "#ef4444" }}
                    title="Xóa"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              </div>

              <textarea
                className="pb-textarea"
                value={prod[descKey] || ""}
                onChange={(e) =>
                  handleUpdateProduct(pIdx, descKey, e.target.value)
                }
                placeholder={currentLang === 'vi' ? "Mô tả..." : "Description..."}
                rows="2"
                style={{
                  marginBottom: "10px",
                  fontSize: "12px",
                  padding: "8px",
                }}
              />
              <input
                className="pb-input"
                value={prod.link}
                onChange={(e) =>
                  handleUpdateProduct(pIdx, "link", e.target.value)
                }
                placeholder="Link chi tiết (VD: /product/zenmuse-h30)..."
                style={{ fontSize: "11px", margin: 0, padding: "8px" }}
              />
            </div>
          ))}
        </div>
        <button
          className="fb-add-item-mini"
          onClick={handleAddProduct}
          style={{ marginTop: "15px", minHeight: "60px" }}
        >
          <FaPlus size={12} /> Thêm Sản phẩm
        </button>
      </div>
    </div>
  );
};

export default FeatureBlock;
