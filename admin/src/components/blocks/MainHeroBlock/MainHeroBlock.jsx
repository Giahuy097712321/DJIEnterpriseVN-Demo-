import React from "react";
import { FaTrash, FaCloudUploadAlt } from "react-icons/fa";
import { getMediaType } from "../MediaHelper";
import "./MainHeroBlock.css";

const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const MainHeroBlock = ({ section, index, onUpdate, onDelete, onUpload }) => {
  const mediaType = getMediaType(section.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;

  return (
    <div className="pb-section-card main-hero-block">
      <div className="pb-card-header">
        <span className="pb-card-title">KHỐI #{index + 1}: MAIN HERO (BANNER GIỚI THIỆU)</span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn"><FaTrash /> Xóa</button>
      </div>

      <div className="mhb-layout">
        {/* --- CỘT TRÁI: NHẬP NỘI DUNG --- */}
        <div className="mhb-inputs">
          <label className="pb-label">TIÊU ĐỀ PHỤ (CHỮ NHỎ TRÊN CÙNG)</label>
          <input className="pb-input" value={section.subtitle || ""} onChange={(e) => onUpdate(index, "subtitle", e.target.value)} placeholder="VD: Long-Endurance Drone Platform..." />

          <label className="pb-label">TIÊU ĐỀ CHÍNH (CHỮ TO NHẤT)</label>
          <input className="pb-input large" value={section.mainTitle || ""} onChange={(e) => onUpdate(index, "mainTitle", e.target.value)} placeholder="VD: DJI MATRICE 400" />

          <label className="pb-label">MÔ TẢ NGẮN (CHỮ IN ĐẬM DƯỚI TIÊU ĐỀ)</label>
          <input className="pb-input" value={section.description || ""} onChange={(e) => onUpdate(index, "description", e.target.value)} placeholder="VD: Engineered for Excellence..." />

          <div style={{ display: "flex", gap: "15px" }}>
            <div style={{ flex: 1 }}>
              <label className="pb-label">TÊN NÚT BẤM</label>
              <input className="pb-input" value={section.buttonText || ""} onChange={(e) => onUpdate(index, "buttonText", e.target.value)} placeholder="VD: Watch Video ►" />
            </div>
            <div style={{ flex: 1 }}>
              <label className="pb-label">LINK NÚT BẤM</label>
              <input className="pb-input" value={section.buttonLink || ""} onChange={(e) => onUpdate(index, "buttonLink", e.target.value)} placeholder="VD: https://youtube.com/..." />
            </div>
          </div>
        </div>

        {/* --- CỘT PHẢI: VIDEO NỀN & PREVIEW --- */}
        <div className="mhb-media">
           <label className="pb-label" style={{marginBottom: '10px'}}>MEDIA NỀN & LIVE PREVIEW</label>
           
           <div className="mhb-preview-container">
              {/* Lớp nền Video/Ảnh */}
              <div className="mhb-preview-bg">
                {mediaType === "video" && <video src={section.image} autoPlay muted loop playsInline />}
                {mediaType === "youtube" && ytId && <iframe src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0`} frameBorder="0" allowFullScreen />}
                {mediaType === "image" && <img src={section.image} alt="" />}
                {!section.image && <div className="mhb-empty-bg">Chưa có video/ảnh nền</div>}
                <div className="mhb-overlay-dark"></div>
              </div>
              
              {/* Lớp chữ đè lên */}
              <div className="mhb-preview-content">
                <div className="mhb-preview-sub">{section.subtitle || "Tiêu đề phụ"}</div>
                <div className="mhb-preview-title">{section.mainTitle || "DJI MATRICE"}</div>
                <div className="mhb-preview-desc">{section.description || "Mô tả ngắn"}</div>
                {section.buttonText && <div className="mhb-preview-btn">{section.buttonText}</div>}
              </div>
           </div>

           <div className="mhb-upload-actions" style={{marginTop: 15}}>
              <button className="pb-upload-btn-block" onClick={() => onUpload(index)}><FaCloudUploadAlt /> Upload File Nền</button>
              <input className="pb-url-input" value={section.image || ""} onChange={(e) => onUpdate(index, "image", e.target.value)} placeholder="Hoặc dán link video/ảnh nền..."/>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MainHeroBlock;