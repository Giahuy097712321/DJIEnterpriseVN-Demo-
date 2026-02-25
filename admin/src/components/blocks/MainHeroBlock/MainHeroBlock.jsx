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

const MainHeroBlock = ({ section, index, onUpdate, onDelete, onUpload, currentLang = "vi" }) => {
  const mediaType = getMediaType(section.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;

  // Logic Key Động
  const langSuffix = `_${currentLang}`;
  const subtitleKey = `subtitle${langSuffix}`;
  const mainTitleKey = `mainTitle${langSuffix}`;
  const descriptionKey = `description${langSuffix}`;
  const buttonTextKey = `buttonText${langSuffix}`;

  // Logic cảnh báo thiếu dịch
  const isMissingCurrent = currentLang === 'en'
    ? (!!section.mainTitle_vi && !section.mainTitle_en)
    : (!!section.mainTitle_en && !section.mainTitle_vi);

  return (
    <div className="pb-section-card main-hero-block" style={{ border: isMissingCurrent ? '1px solid #ef4444' : '1px solid #e2e8f0' }}>
      <div className="pb-card-header">
        <span className="pb-card-title">
          KHỐI #{index + 1}: MAIN HERO (BANNER GIỚI THIỆU)
          <span style={{ marginLeft: '10px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: '#333' }}>{currentLang.toUpperCase()}</span>
          {isMissingCurrent && <span style={{ color: '#ef4444', fontSize: '11px', marginLeft: '10px', fontWeight: 'bold' }}>⚠️ Thiếu dịch</span>}
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn"><FaTrash /> Xóa</button>
      </div>

      <div className="mhb-layout">
        {/* --- CỘT TRÁI: NHẬP NỘI DUNG --- */}
        <div className="mhb-inputs">
          <label className="pb-label">TIÊU ĐỀ PHỤ ({currentLang.toUpperCase()})</label>
          <input className="pb-input" value={section[subtitleKey] || ""} onChange={(e) => onUpdate(index, subtitleKey, e.target.value)} placeholder={currentLang === 'vi' ? "VD: Nền tảng Drone..." : "VD: Long-Endurance Drone Platform..."} />

          <label className="pb-label">TIÊU ĐỀ CHÍNH ({currentLang.toUpperCase()})</label>
          <input className="pb-input large" value={section[mainTitleKey] || ""} onChange={(e) => onUpdate(index, mainTitleKey, e.target.value)} placeholder={currentLang === 'vi' ? "VD: DJI MATRICE 400..." : "VD: DJI MATRICE 400..."} />

          <label className="pb-label">MÔ TẢ NGẮN ({currentLang.toUpperCase()})</label>
          <input className="pb-input" value={section[descriptionKey] || ""} onChange={(e) => onUpdate(index, descriptionKey, e.target.value)} placeholder={currentLang === 'vi' ? "VD: Thiết kế cho sự xuất sắc..." : "VD: Engineered for Excellence..."} />

          <div style={{ display: "flex", gap: "15px" }}>
            <div style={{ flex: 1 }}>
              <label className="pb-label">TÊN NÚT BẤM ({currentLang.toUpperCase()})</label>
              <input className="pb-input" value={section[buttonTextKey] || ""} onChange={(e) => onUpdate(index, buttonTextKey, e.target.value)} placeholder={currentLang === 'vi' ? "VD: Xem Video ►" : "VD: Watch Video ►"} />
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
                <div className="mhb-preview-sub">{section[subtitleKey] || section.subtitle || "Tiêu đề phụ"}</div>
                <div className="mhb-preview-title">{section[mainTitleKey] || section.mainTitle || "DJI MATRICE"}</div>
                <div className="mhb-preview-desc">{section[descriptionKey] || section.description || "Mô tả ngắn"}</div>
                {(section[buttonTextKey] || section.buttonText) && <div className="mhb-preview-btn">{section[buttonTextKey] || section.buttonText}</div>}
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