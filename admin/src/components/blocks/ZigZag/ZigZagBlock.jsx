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
          <input
            className="pb-input"
            value={section.title}
            onChange={(e) => onUpdate(index, "title", e.target.value)}
            placeholder="Tiêu đề..."
          />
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
