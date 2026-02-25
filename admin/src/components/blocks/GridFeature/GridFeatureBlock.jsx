import React, { useState, useRef } from "react";
import { FaTrash, FaPlus, FaImage } from "react-icons/fa";
import { getMediaType } from "../MediaHelper";
import "./GridFeatureBlock.css";

const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const GridFeatureBlock = ({ section, index, onUpdate, onDelete, currentLang = "vi" }) => {
  const fileInputRef = useRef(null);
  const [uploadIndex, setUploadIndex] = useState(null);

  const renderColorCombo = (label, value, onChangeField) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: "0 0 140px" }}>
      {label && <span style={{ fontSize: "10px", color: "#64748b", fontWeight: 'bold' }}>{label}</span>}
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <div style={{ width: "30px", height: "30px", borderRadius: "4px", border: "1px solid #e2e8f0", background: value || "#ffffff", position: "relative", overflow: "hidden", flexShrink: 0 }}>
          <input
            type="color"
            style={{ opacity: 0, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", cursor: "pointer" }}
            value={/^#[0-9A-F]{6}$/i.test(value) ? value : "#ffffff"}
            onChange={(e) => onUpdate(index, onChangeField, e.target.value)}
          />
        </div>
        <input
          className="pb-input"
          style={{ margin: 0, fontSize: "11px", padding: "4px 8px", flex: 1, height: "30px" }}
          value={value || ""}
          onChange={(e) => onUpdate(index, onChangeField, e.target.value)}
          placeholder="#Hex..."
        />
      </div>
    </div>
  );

  // Logic Key Động
  const langSuffix = `_${currentLang}`;
  const titleKey = `title${langSuffix}`;
  const subTitleKey = `subTitle${langSuffix}`;
  const descKey = `description${langSuffix}`;

  const items = section.items || [];

  const handleAddItem = () => {
    const newItems = [...items, {
      id: Date.now(),
      // Không set cứng title/description nữa để placeholder hoạt động
      description: "Mô tả chi tiết tính năng...",
      image: ""
    }];
    onUpdate(index, "items", newItems);
  };

  const handleUpdateItem = (idx, field, value) => {
    const newItems = [...items];
    newItems[idx][field] = value;
    onUpdate(index, "items", newItems);
  };

  const handleRemoveItem = (idx) => {
    const newItems = items.filter((_, i) => i !== idx);
    onUpdate(index, "items", newItems);
  };

  const triggerUpload = (idx) => {
    setUploadIndex(idx);
    fileInputRef.current.click();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      handleUpdateItem(uploadIndex, "image", reader.result);
      e.target.value = null;
      setUploadIndex(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="pb-section-card feature-block">
      <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileUpload} accept="image/*,video/*" />

      <div className="pb-card-header">
        <span className="pb-card-title">
          KHỐI #{index + 1}: LƯỚI TÍNH NĂNG (GRID FEATURE)
          <span style={{ marginLeft: '10px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: '#333' }}>{currentLang.toUpperCase()}</span>
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn"><FaTrash /> Xóa</button>
      </div>

      {/* --- TIÊU ĐỀ CHÍNH --- */}
      <div className="fb-external-content" style={{ marginBottom: '20px' }}>
        <label className="pb-label">TIÊU ĐỀ KHỐI CHÍNH ({currentLang.toUpperCase()})</label>
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
          <input
            className="pb-input large"
            style={{ flex: 1, margin: 0 }}
            value={section[titleKey] || ""}
            onChange={(e) => onUpdate(index, titleKey, e.target.value)}
            placeholder={currentLang === 'vi' ? "Nhập tiêu đề lớn..." : "Enter main title..."}
          />
          {renderColorCombo(null, section.titleColor, "titleColor")}
        </div>
        
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
          <input
            className="pb-input"
            style={{ flex: 1, margin: 0 }}
            value={section[subTitleKey] || ""}
            onChange={(e) => onUpdate(index, subTitleKey, e.target.value)}
            placeholder={currentLang === 'vi' ? "Nhập tiêu đề nhỏ..." : "Enter subtitle..."}
          />
          {renderColorCombo(null, section.subTitleColor, "subTitleColor")}
        </div>
      </div>

      {/* --- CÁC THẺ TÍNH NĂNG CON --- */}
      <div className="gf-cards-container">
        <label className="pb-label">CÁC THẺ TÍNH NĂNG (CARDS)</label>
        <div className="gf-grid">
          {items.map((item, idx) => {
            const mediaType = getMediaType(item.image);
            const ytId = mediaType === "youtube" ? getYouTubeId(item.image) : null;

            return (
              <div key={item.id} className="gf-card-edit">
                <div className="gf-card-header">
                  <strong>Thẻ #{idx + 1}</strong>
                  <button onClick={() => handleRemoveItem(idx)} className="fb-remove-btn"><FaTrash /></button>
                </div>
                
                {/* Khu vực Media của Thẻ */}
                <div className="gf-media-preview" onClick={() => triggerUpload(idx)}>
                  {mediaType === "video" && <video src={item.image} autoPlay muted loop />}
                  {mediaType === "youtube" && ytId && <img src={`https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`} alt="yt" />}
                  {mediaType === "image" && <img src={item.image} alt="preview" />}
                  {!item.image && <div className="gf-media-empty"><FaImage size={24} color="#cbd5e1" /><br/>Click để tải Media</div>}
                </div>
                <input
                  className="pb-url-input"
                  style={{ fontSize: "11px", marginBottom: '10px' }}
                  value={item.image || ""}
                  onChange={(e) => handleUpdateItem(idx, "image", e.target.value)}
                  placeholder="Hoặc dán link Video/Ảnh..."
                />

                {/* Nội dung của Thẻ */}
                <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
                  <input
                    className="pb-input"
                    style={{ fontWeight: 'bold', margin: 0, flex: 1 }}
                    value={item[titleKey] || ""}
                    onChange={(e) => handleUpdateItem(idx, titleKey, e.target.value)}
                    placeholder={currentLang === 'vi' ? "Tiêu đề thẻ..." : "Card title..."}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <div style={{ width: "30px", height: "30px", borderRadius: "4px", border: "1px solid #e2e8f0", background: item.titleColor || "#ffffff", position: "relative", overflow: "hidden", flexShrink: 0 }} title="Màu tiêu đề thẻ">
                      <input
                        type="color"
                        style={{ opacity: 0, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", cursor: "pointer" }}
                        value={/^#[0-9A-F]{6}$/i.test(item.titleColor) ? item.titleColor : "#ffffff"}
                        onChange={(e) => handleUpdateItem(idx, "titleColor", e.target.value)}
                      />
                    </div>
                    <input
                      className="pb-input"
                      style={{ margin: 0, fontSize: "11px", padding: "4px 8px", width: "70px", height: "30px" }}
                      value={item.titleColor || ""}
                      onChange={(e) => handleUpdateItem(idx, "titleColor", e.target.value)}
                      placeholder="#Hex..."
                    />
                  </div>
                </div>
                <textarea
                  className="pb-textarea"
                  value={item[descKey] || ""}
                  onChange={(e) => handleUpdateItem(idx, descKey, e.target.value)}
                  placeholder={currentLang === 'vi' ? "Mô tả chi tiết..." : "Detailed description..."}
                  rows="4"
                  style={{ marginBottom: 0 }}
                />
              </div>
            );
          })}
        </div>
        <button onClick={handleAddItem} className="fb-add-item-mini" style={{ marginTop: "15px", justifyContent: "center" }}>
          <FaPlus /> Thêm Thẻ Tính Năng
        </button>
      </div>
    </div>
  );
};

export default GridFeatureBlock;