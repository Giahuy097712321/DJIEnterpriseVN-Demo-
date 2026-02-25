import React from "react";
import { FaTrash, FaCloudUploadAlt } from "react-icons/fa";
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

const ZigZagBlock = ({ section, index, onUpdate, onDelete, onUpload }) => {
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

  return (
    <div className="pb-section-card">
      <div className="pb-card-header">
        <span className="pb-card-title">KHỐI #{index + 1}: ZIGZAG</span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa khối
        </button>
      </div>

      <div className="pb-grid-2">
        <div>
          <label className="pb-label">TIÊU ĐỀ</label>
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
            <input
              className="pb-input"
              style={{ flex: 1, margin: 0 }}
              value={section.title}
              onChange={(e) => onUpdate(index, "title", e.target.value)}
              placeholder="Tiêu đề..."
            />
            {renderColorCombo(null, section.titleColor, "titleColor")}
          </div>
          
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
            <input
              className="pb-input"
              style={{ flex: 1, margin: 0, fontSize: '13px' }}
              value={section.subTitle || ""}
              onChange={(e) => onUpdate(index, "subTitle", e.target.value)}
              placeholder="Tiêu đề nhỏ (Subtitle)..."
            />
            {renderColorCombo(null, section.subTitleColor, "subTitleColor")}
          </div>

          <label className="pb-label">NỘI DUNG</label>
          <div className="pb-quill-wrapper">
            <ReactQuill
              theme="snow"
              value={section.description}
              onChange={(val) => onUpdate(index, "description", val)}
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
