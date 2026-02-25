import React from "react";
import { FaTrash, FaCloudUploadAlt, FaList } from "react-icons/fa";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { MediaPreview } from "../MediaHelper";

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "clean"],
  ],
};
const formats = [
  "header",
  "bold",
  "italic",
  "underline",
  "list",
  "bullet",
  "link",
];

const ZigZagBlock = ({ section, index, onUpdate, onDelete, onUpload, currentLang = "vi" }) => {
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

  // 1. Logic Key Động (Dynamic Keys)
  const langSuffix = `_${currentLang}`;
  const titleKey = `title${langSuffix}`;
  const subTitleKey = `subTitle${langSuffix}`;
  const descKey = `description${langSuffix}`;

  // 2. Logic cảnh báo thiếu dịch
  const isMissingCurrent = currentLang === 'en'
    ? ((!!section.title_vi && !section.title_en) || (!!section.description_vi && !section.description_en))
    : ((!!section.title_en && !section.title_vi) || (!!section.description_en && !section.description_vi));

  return (
    <div className="pb-section-card" style={{ border: isMissingCurrent ? '1px solid #ef4444' : '1px solid #e2e8f0' }}>
      <div className="pb-card-header">
        <span className="pb-card-title">
          <FaList /> KHỐI #{index + 1}: ZIGZAG
          <span style={{ marginLeft: '10px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: '#333' }}>{currentLang.toUpperCase()}</span>
          {isMissingCurrent && <span style={{ color: '#ef4444', fontSize: '11px', marginLeft: '10px', fontWeight: 'bold' }}>⚠️ Thiếu dịch</span>}
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa khối
        </button>
      </div>

      <div className="pb-grid-2">
        <div>
          <label className="pb-label">TIÊU ĐỀ ({currentLang.toUpperCase()})</label>
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
            <input
              className="pb-input"
              style={{ flex: 1, margin: 0 }}
              value={section[titleKey] || ""}
              onChange={(e) => onUpdate(index, titleKey, e.target.value)}
              placeholder={currentLang === 'vi' ? "Tiêu đề..." : "Title..."}
            />
            {renderColorCombo(null, section.titleColor, "titleColor")}
          </div>
          
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
            <input
              className="pb-input"
              style={{ flex: 1, margin: 0, fontSize: '13px' }}
              value={section[subTitleKey] || ""}
              onChange={(e) => onUpdate(index, subTitleKey, e.target.value)}
              placeholder={currentLang === 'vi' ? "Tiêu đề nhỏ..." : "Subtitle..."}
            />
            {renderColorCombo(null, section.subTitleColor, "subTitleColor")}
          </div>

          <label className="pb-label">NỘI DUNG ({currentLang.toUpperCase()})</label>
          <div className="pb-quill-wrapper">
            <ReactQuill
              key={descKey}
              theme="snow"
              value={section[descKey] || ""}
              onChange={(val) => onUpdate(index, descKey, val)}
              modules={modules}
              formats={formats}
              style={{ height: "200px", marginBottom: "50px" }}
            />
          </div>
        </div>
        <div>
          <label className="pb-label">HÌNH ẢNH / VIDEO</label>
          <MediaPreview
            url={section.image}
            onDelete={() => onUpdate(index, "image", "")}
          />

          <div className="pb-upload-area">
            <button
              className="pb-upload-btn-block"
              onClick={() => onUpload(index)}
            >
              <FaCloudUploadAlt /> Upload File
            </button>
            <input
              className="pb-url-input"
              value={section.image}
              onChange={(e) => onUpdate(index, "image", e.target.value)}
              placeholder="Dán URL YouTube/Ảnh..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZigZagBlock;
