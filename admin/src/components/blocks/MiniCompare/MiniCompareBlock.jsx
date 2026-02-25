import React, { useState, useRef } from "react";
import {
  FaTrash,
  FaCloudUploadAlt,
  FaPlus,
  FaImage,
  FaFillDrip,
} from "react-icons/fa";
import "./MiniCompareBlock.css";

const MiniCompareBlock = ({ section, index, onUpdate, onDelete, currentLang = "vi" }) => {
  const fileInputRef = useRef(null);
  const [uploadTarget, setUploadTarget] = useState(null);

  const columns = section.columns || [];

  const handleAddColumn = () => {
    const newCol = {
      id: Date.now(),
      titleColor: "#ffffff",
      image: "",
      specs: [{ id: Date.now() + 1 }],
    };
    onUpdate(index, "columns", [...columns, newCol]);
  };
  const handleRemoveColumn = (colIdx) => {
    const newCols = columns.filter((_, i) => i !== colIdx);
    onUpdate(index, "columns", newCols);
  };
  const handleUpdateColumn = (colIdx, field, value) => {
    const newCols = [...columns];
    newCols[colIdx][field] = value;
    onUpdate(index, "columns", newCols);
  };
  const handleAddSpec = (colIdx) => {
    const newCols = [...columns];
    newCols[colIdx].specs.push({
      id: Date.now(),
    });
    onUpdate(index, "columns", newCols);
  };
  const handleUpdateSpec = (colIdx, specIdx, field, value) => {
    const newCols = [...columns];
    newCols[colIdx].specs[specIdx][field] = value;
    onUpdate(index, "columns", newCols);
  };
  const handleRemoveSpec = (colIdx, specIdx) => {
    const newCols = [...columns];
    newCols[colIdx].specs = newCols[colIdx].specs.filter(
      (_, i) => i !== specIdx,
    );
    onUpdate(index, "columns", newCols);
  };

  const triggerUpload = (target) => {
    setUploadTarget(target);
    fileInputRef.current.click();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (uploadTarget === "header")
        onUpdate(index, "headerImage", reader.result);
      else handleUpdateColumn(uploadTarget, "image", reader.result);
      e.target.value = null;
      setUploadTarget(null);
    };
    reader.readAsDataURL(file);
  };

  // ==========================================
  // COMPONENT BỘ CHỌN MÀU GRADIENT TRỰC QUAN
  // (Đã tích hợp ô nhập Text + Ô chọn Màu kép)
  // ==========================================
  const renderGradientPicker = (prefix, labelText) => {
    const typeField = `${prefix}Type`;
    const c1Field = `${prefix}Color1`;
    const c2Field = `${prefix}Color2`;
    const angleField = `${prefix}Angle`;

    const type = section[typeField] || "solid";
    const c1 = section[c1Field] || "#000000";
    const c2 = section[c2Field] || "#1a2235";
    const angle = section[angleField] || "180deg";

    let previewBg = c1;
    if (type === "linear")
      previewBg = `linear-gradient(${angle}, ${c1}, ${c2})`;
    if (type === "radial")
      previewBg = `radial-gradient(circle at center, ${c1} 0%, ${c2} 100%)`;

    return (
      <div
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "15px",
        }}
      >
        <label
          className="pb-label"
          style={{
            color: "#333",
            display: "flex",
            alignItems: "center",
            gap: "5px",
            marginBottom: "10px",
          }}
        >
          <FaFillDrip /> {labelText}
        </label>

        <div
          style={{
            width: "100%",
            height: "40px",
            background: previewBg,
            borderRadius: "6px",
            marginBottom: "15px",
            border: "1px solid #cbd5e1",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{ fontSize: "12px", fontWeight: "bold", width: "80px" }}
            >
              Kiểu màu:
            </span>
            <select
              className="pb-select-mini"
              style={{ flex: 1, margin: 0 }}
              value={type}
              onChange={(e) => onUpdate(index, typeField, e.target.value)}
            >
              <option value="solid">Màu đơn sắc (Solid)</option>
              <option value="linear">Chuyển sắc phẳng (Linear)</option>
              <option value="radial">Chuyển sắc tỏa tròn (Radial)</option>
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{ fontSize: "12px", fontWeight: "bold", width: "80px" }}
            >
              Bảng màu:
            </span>
            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              {/* --- KHỐI NHẬP MÀU 1 (BẢNG MÀU + Ô NHẬP HEX) --- */}
              <div
                style={{ display: "flex", alignItems: "center", gap: "5px" }}
              >
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "4px",
                    border: "1px solid #e2e8f0",
                    background: c1,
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
                    value={/^#[0-9A-F]{6}$/i.test(c1) ? c1 : "#ffffff"}
                    onChange={(e) => onUpdate(index, c1Field, e.target.value)}
                  />
                </div>
                <input
                  className="pb-input"
                  style={{
                    margin: 0,
                    fontSize: "11px",
                    padding: "4px 6px",
                    width: "70px",
                    height: "26px",
                  }}
                  value={c1}
                  onChange={(e) => onUpdate(index, c1Field, e.target.value)}
                  placeholder="#Hex"
                />
              </div>

              {type !== "solid" && (
                <>
                  <span style={{ fontSize: "12px", color: "#64748b" }}>
                    đến
                  </span>
                  {/* --- KHỐI NHẬP MÀU 2 (BẢNG MÀU + Ô NHẬP HEX) --- */}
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
                        background: c2,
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
                        value={/^#[0-9A-F]{6}$/i.test(c2) ? c2 : "#ffffff"}
                        onChange={(e) =>
                          onUpdate(index, c2Field, e.target.value)
                        }
                      />
                    </div>
                    <input
                      className="pb-input"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "4px 6px",
                        width: "70px",
                        height: "26px",
                      }}
                      value={c2}
                      onChange={(e) => onUpdate(index, c2Field, e.target.value)}
                      placeholder="#Hex"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {type === "linear" && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span
                style={{ fontSize: "12px", fontWeight: "bold", width: "80px" }}
              >
                Hướng:
              </span>
              <select
                className="pb-select-mini"
                style={{ flex: 1, margin: 0 }}
                value={angle}
                onChange={(e) => onUpdate(index, angleField, e.target.value)}
              >
                <option value="180deg">⬇ Từ Trên xuống Dưới</option>
                <option value="0deg">⬆ Từ Dưới lên Trên</option>
                <option value="90deg">➡ Từ Trái sang Phải</option>
                <option value="270deg">⬅ Từ Phải sang Trái</option>
                <option value="135deg">↘ Góc chéo</option>
              </select>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Logic Key Động
  const langSuffix = `_${currentLang}`;
  const headerTitleKey = `headerTitle${langSuffix}`;
  const headerDescKey = `headerDesc${langSuffix}`;
  const colTitleKey = `title${langSuffix}`;
  const specNameKey = `name${langSuffix}`;
  const specValueKey = `value${langSuffix}`;

  return (
    <div className="pb-section-card feature-block">
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
        accept="image/*"
      />

      <div className="pb-card-header" style={{ marginBottom: "20px" }}>
        <span className="pb-card-title">
          KHỐI #{index + 1}: MINI COMPARE (BẢNG SO SÁNH)
          <span style={{ marginLeft: '10px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: '#333' }}>{currentLang.toUpperCase()}</span>
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      {/* --- 1. BANNER --- */}
      <div
        className="fb-external-content"
        style={{ marginBottom: "20px", padding: "20px" }}
      >
        <label
          className="pb-label"
          style={{ color: "#0050b8", fontSize: "13px" }}
        >
          1. NỘI DUNG MỞ ĐẦU (HERO BANNER) ({currentLang.toUpperCase()})
        </label>

        <div
          style={{
            display: "flex",
            gap: "15px",
            marginTop: "15px",
            marginBottom: "15px",
          }}
        >
          <div style={{ flex: 1 }}>
            <label className="pb-label">Kích thước Ảnh Banner</label>
            <select
              className="pb-select-mini"
              style={{ width: "100%", height: "36px" }}
              value={section.isFullWidth ? "true" : "false"}
              onChange={(e) =>
                onUpdate(index, "isFullWidth", e.target.value === "true")
              }
            >
              <option value="false">Thu gọn (Vừa khung)</option>
              <option value="true">Tràn viền (100% Màn hình)</option>
            </select>
          </div>
        </div>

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
            placeholder={currentLang === 'vi' ? "Tiêu đề lớn..." : "Main Title..."}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: "9px", color: "#64748b" }}>Màu chữ</span>
            <input
              type="color"
              value={section.headerTitleColor || "#ffffff"}
              onChange={(e) =>
                onUpdate(index, "headerTitleColor", e.target.value)
              }
              style={{
                width: "30px",
                height: "30px",
                padding: "0",
                cursor: "pointer",
                border: "none",
                background: "transparent",
              }}
              title="Màu chữ tiêu đề"
            />
          </div>
        </div>

        <textarea
          className="pb-textarea"
          value={section[headerDescKey] || ""}
          onChange={(e) => onUpdate(index, headerDescKey, e.target.value)}
          placeholder={currentLang === 'vi' ? "Mô tả phụ..." : "Sub description..."}
          rows="2"
          style={{ marginBottom: "10px" }}
        />

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            className="pb-upload-btn-block"
            style={{ width: "150px", padding: "10px" }}
            onClick={() => triggerUpload("header")}
          >
            <FaCloudUploadAlt /> Ảnh Banner
          </button>
          <input
            className="pb-input"
            style={{ flex: 1, margin: 0, fontSize: "12px" }}
            value={section.headerImage || ""}
            onChange={(e) => onUpdate(index, "headerImage", e.target.value)}
            placeholder="Hoặc dán link ảnh banner..."
          />
        </div>
        {section.headerImage && (
          <img
            src={section.headerImage}
            alt="preview"
            style={{
              height: "80px",
              objectFit: "contain",
              marginTop: "10px",
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
            }}
          />
        )}
      </div>

      {/* --- 2. GIAO DIỆN CHỌN MÀU GRADIENT MỚI --- */}
      <div
        className="fb-external-content"
        style={{ marginBottom: "30px", padding: "20px" }}
      >
        <label
          className="pb-label"
          style={{
            color: "#e59934",
            fontSize: "13px",
            display: "block",
            marginBottom: "15px",
          }}
        >
          2. CÀI ĐẶT MÀU NỀN & GRADIENT
        </label>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
          }}
        >
          {renderGradientPicker("bg", "MÀU NỀN TOÀN KHỐI (BACKGROUND LỚN)")}
          {renderGradientPicker("colBg", "MÀU NỀN CỦA TỪNG Ô SO SÁNH")}
        </div>
      </div>

      {/* --- 3. CÁC CỘT SO SÁNH --- */}
      <label
        className="pb-label"
        style={{
          color: "#10b981",
          fontSize: "13px",
          display: "block",
          marginBottom: "15px",
        }}
      >
        3. QUẢN LÝ CÁC CỘT SO SÁNH
      </label>
      <div
        className="mc-columns-grid"
        style={{ gridTemplateColumns: `repeat(${columns.length || 1}, 1fr)` }}
      >
        {columns.map((col, cIdx) => (
          <div key={col.id} className="mc-column-card">
            <div className="mc-col-header">
              <strong style={{ color: "#0050b8" }}>Cột #{cIdx + 1}</strong>
              <button
                onClick={() => handleRemoveColumn(cIdx)}
                className="fb-remove-btn"
              >
                <FaTrash />
              </button>
            </div>

            <div
              className="mc-image-upload"
              onClick={() => triggerUpload(cIdx)}
            >
              {col.image ? (
                <img src={col.image} alt="" />
              ) : (
                <div className="mc-empty-img">
                  <FaImage size={24} />
                  <span>Tải ảnh</span>
                </div>
              )}
            </div>
            <input
              className="pb-input"
              style={{ fontSize: "11px", marginBottom: "15px" }}
              value={col.image || ""}
              onChange={(e) =>
                handleUpdateColumn(cIdx, "image", e.target.value)
              }
              placeholder="Hoặc dán link ảnh..."
            />

            <label className="pb-label">TIÊU ĐỀ (TÊN PHIÊN BẢN) ({currentLang.toUpperCase()})</label>
            <input
              className="pb-input"
              style={{ fontWeight: "bold" }}
              value={col[colTitleKey] || ""}
              onChange={(e) => handleUpdateColumn(cIdx, colTitleKey, e.target.value)}
              placeholder={currentLang === 'vi' ? "Tên phiên bản..." : "Version Name..."}
            />

            {/* Tích hợp chọn màu Tiêu đề Cột Kép */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                marginBottom: "15px",
              }}
            >
              <span
                style={{
                  fontSize: "10px",
                  color: "#64748b",
                  fontWeight: "bold",
                }}
              >
                Màu chữ Tiêu đề
              </span>
              <div
                style={{ display: "flex", alignItems: "center", gap: "5px" }}
              >
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "4px",
                    border: "1px solid #e2e8f0",
                    background: col.titleColor || "#ffffff",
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
                      /^#[0-9A-F]{6}$/i.test(col.titleColor)
                        ? col.titleColor
                        : "#ffffff"
                    }
                    onChange={(e) =>
                      handleUpdateColumn(cIdx, "titleColor", e.target.value)
                    }
                  />
                </div>
                <input
                  className="pb-input"
                  style={{
                    margin: 0,
                    fontSize: "11px",
                    padding: "4px 8px",
                    flex: 1,
                    height: "30px",
                  }}
                  value={col.titleColor || ""}
                  onChange={(e) =>
                    handleUpdateColumn(cIdx, "titleColor", e.target.value)
                  }
                  placeholder="#Hex or gradient..."
                />
              </div>
            </div>

            <hr
              style={{
                margin: "10px 0 20px 0",
                borderTop: "1px dashed #cbd5e1",
              }}
            />

            <label className="pb-label">DANH SÁCH THÔNG SỐ ({currentLang.toUpperCase()})</label>
            <div className="mc-specs-list">
              {col.specs?.map((spec, sIdx) => (
                <div key={spec.id} className="mc-spec-item">
                  <div style={{ display: "flex", gap: "10px" }}>
                    <input
                      className="pb-input"
                      style={{
                        flex: 1,
                        fontWeight: "bold",
                        margin: 0,
                        padding: "6px",
                      }}
                      value={spec[specNameKey] || ""}
                      onChange={(e) =>
                        handleUpdateSpec(cIdx, sIdx, specNameKey, e.target.value)
                      }
                      placeholder={currentLang === 'vi' ? "Tên thông số..." : "Spec Name..."}
                    />
                    <button
                      className="fb-remove-btn"
                      onClick={() => handleRemoveSpec(cIdx, sIdx)}
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                  <textarea
                    className="pb-textarea"
                    style={{
                      fontSize: "11px",
                      margin: 0,
                      padding: "6px",
                      marginTop: "5px",
                    }}
                    rows="2"
                    value={spec[specValueKey] || ""}
                    onChange={(e) =>
                      handleUpdateSpec(cIdx, sIdx, specValueKey, e.target.value)
                    }
                    placeholder={currentLang === 'vi' ? "Chi tiết..." : "Value..."}
                  />
                </div>
              ))}
            </div>
            <button
              className="fb-add-item-mini"
              onClick={() => handleAddSpec(cIdx)}
              style={{ minHeight: "40px", padding: "10px", marginTop: "10px" }}
            >
              <FaPlus size={12} /> Thêm thông số
            </button>
          </div>
        ))}
      </div>

      {columns.length < 4 && (
        <button
          className="pb-upload-btn-block"
          onClick={handleAddColumn}
          style={{ marginTop: "20px", background: "#10b981" }}
        >
          <FaPlus /> Thêm Cột So Sánh Mới
        </button>
      )}
    </div>
  );
};

export default MiniCompareBlock;
