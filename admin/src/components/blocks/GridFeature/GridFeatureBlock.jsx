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

const GridFeatureBlock = ({ section, index, onUpdate, onDelete }) => {
  const fileInputRef = useRef(null);
  const [uploadIndex, setUploadIndex] = useState(null);

  const items = section.items || [];

  const handleAddItem = () => {
    const newItems = [...items, {
      id: Date.now(),
      title: "Tiêu đề tính năng",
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
        <span className="pb-card-title">KHỐI #{index + 1}: LƯỚI TÍNH NĂNG (GRID FEATURE)</span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn"><FaTrash /> Xóa</button>
      </div>

      {/* --- TIÊU ĐỀ CHÍNH --- */}
      <div className="fb-external-content" style={{ marginBottom: '20px' }}>
        <label className="pb-label">TIÊU ĐỀ KHỐI CHÍNH</label>
        <input
          className="pb-input large"
          style={{ width: '100%', margin: 0, textAlign: 'center' }}
          value={section.title || ""}
          onChange={(e) => onUpdate(index, "title", e.target.value)}
          placeholder="Nhập tiêu đề lớn (VD: Robust Video Transmission)"
        />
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
                <input
                  className="pb-input"
                  style={{ fontWeight: 'bold' }}
                  value={item.title}
                  onChange={(e) => handleUpdateItem(idx, "title", e.target.value)}
                  placeholder="Tiêu đề thẻ..."
                />
                <textarea
                  className="pb-textarea"
                  value={item.description}
                  onChange={(e) => handleUpdateItem(idx, "description", e.target.value)}
                  placeholder="Mô tả chi tiết..."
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