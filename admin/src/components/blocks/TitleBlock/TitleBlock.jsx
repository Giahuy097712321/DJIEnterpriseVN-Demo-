import React from "react";
import { FaTrash, FaHeading, FaArrowsAltV } from "react-icons/fa";

const TitleBlock = ({ section, index, onUpdate, onDelete }) => {
  const renderColorCombo = (label, value, onChangeField) => (
    <div
      style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}
    >
      {label && (
        <span
          style={{ fontSize: "10px", color: "#64748b", fontWeight: "bold" }}
        >
          {label}
        </span>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <div
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            background: value || "#ffffff",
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
            value={/^#[0-9A-F]{6}$/i.test(value) ? value : "#ffffff"}
            onChange={(e) => onUpdate(index, onChangeField, e.target.value)}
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
          value={value || ""}
          onChange={(e) => onUpdate(index, onChangeField, e.target.value)}
          placeholder="#Hex or gradient..."
        />
      </div>
    </div>
  );

  const marginTop = section.marginTop !== undefined ? section.marginTop : 80;
  const marginBottom =
    section.marginBottom !== undefined ? section.marginBottom : 40;
  const titleGap = section.titleGap !== undefined ? section.titleGap : 15; // Mặc định cách nhau 15px

  return (
    <div className="pb-section-card feature-block">
      <div className="pb-card-header" style={{ marginBottom: "20px" }}>
        <span className="pb-card-title">
          <FaHeading /> KHỐI #{index + 1}: TIÊU ĐỀ ĐỘC LẬP
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      <div style={{ display: "flex", gap: "20px" }}>
        {/* CỘT TRÁI: NHẬP LIỆU */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "15px",
          }}
        >
          <div className="fb-external-content" style={{ padding: "15px" }}>
            <label className="pb-label" style={{ color: "#0050b8" }}>
              NỘI DUNG TIÊU ĐỀ
            </label>

            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "flex-end",
                marginBottom: "15px",
              }}
            >
              <div style={{ flex: 2 }}>
                <span
                  style={{
                    fontSize: "10px",
                    color: "#64748b",
                    fontWeight: "bold",
                  }}
                >
                  Tiêu đề chính lớn
                </span>
                <input
                  className="pb-input large"
                  style={{ margin: 0, width: "100%" }}
                  value={section.mainTitle || ""}
                  onChange={(e) => onUpdate(index, "mainTitle", e.target.value)}
                  placeholder="VD: Crystal Clear Vision..."
                />
              </div>
              {renderColorCombo(
                "Màu Tiêu đề chính",
                section.mainTitleColor,
                "mainTitleColor",
              )}
            </div>

            <div
              style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}
            >
              <div style={{ flex: 2 }}>
                <span
                  style={{
                    fontSize: "10px",
                    color: "#64748b",
                    fontWeight: "bold",
                  }}
                >
                  Tiêu đề phụ nhỏ
                </span>
                <input
                  className="pb-input"
                  style={{ margin: 0, width: "100%" }}
                  value={section.subTitle || ""}
                  onChange={(e) => onUpdate(index, "subTitle", e.target.value)}
                  placeholder="VD: Capture Every Detail..."
                />
              </div>
              {renderColorCombo(
                "Màu Tiêu đề phụ",
                section.subTitleColor,
                "subTitleColor",
              )}
            </div>
          </div>

          <div className="fb-external-content" style={{ padding: "15px" }}>
            <label
              className="pb-label"
              style={{
                color: "#e59934",
                display: "flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <FaArrowsAltV /> CĂN CHỈNH KHOẢNG CÁCH (MARGIN)
            </label>

            {/* 3 THANH TRƯỢT */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "15px",
                marginTop: "10px",
              }}
            >
              <div>
                <span style={{ fontSize: "11px", fontWeight: "bold" }}>
                  Cách phía trên: {marginTop}px
                </span>
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="10"
                  style={{ width: "100%" }}
                  value={marginTop}
                  onChange={(e) =>
                    onUpdate(index, "marginTop", parseInt(e.target.value))
                  }
                />
              </div>
              <div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "bold",
                    color: "#0050b8",
                  }}
                >
                  Cách 2 tiêu đề: {titleGap}px
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  style={{ width: "100%" }}
                  value={titleGap}
                  onChange={(e) =>
                    onUpdate(index, "titleGap", parseInt(e.target.value))
                  }
                />
              </div>
              <div>
                <span style={{ fontSize: "11px", fontWeight: "bold" }}>
                  Cách phía dưới: {marginBottom}px
                </span>
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="10"
                  style={{ width: "100%" }}
                  value={marginBottom}
                  onChange={(e) =>
                    onUpdate(index, "marginBottom", parseInt(e.target.value))
                  }
                />
              </div>
            </div>

            <div style={{ marginTop: "15px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  display: "block",
                  marginBottom: "5px",
                }}
              >
                Căn lề chữ:
              </span>
              <select
                className="pb-select-mini"
                value={section.textAlign || "center"}
                onChange={(e) => onUpdate(index, "textAlign", e.target.value)}
              >
                <option value="center">Căn giữa</option>
                <option value="left">Căn trái</option>
                <option value="right">Căn phải</option>
              </select>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: LIVE PREVIEW MARGIN */}
        <div style={{ flex: 1 }}>
          <label className="pb-label" style={{ color: "#10b981" }}>
            XEM TRƯỚC KHOẢNG CÁCH
          </label>
          <div
            style={{
              background: "#1e293b",
              border: "2px solid #334155",
              borderRadius: "8px",
              overflow: "hidden",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                height: "20px",
                background: "#334155",
                borderBottom: "1px solid #475569",
                fontSize: "10px",
                color: "#94a3b8",
                textAlign: "center",
                lineHeight: "20px",
              }}
            >
              Block phía trên
            </div>

            {marginTop > 0 && (
              <div
                style={{
                  height: `${marginTop / 2}px`,
                  background:
                    "repeating-linear-gradient(45deg, rgba(255,255,255,0.05), rgba(255,255,255,0.05) 10px, transparent 10px, transparent 20px)",
                  borderBottom: "1px dashed #64748b",
                }}
                title={`Margin Top: ${marginTop}px`}
              />
            )}

            <div
              style={{
                textAlign: section.textAlign || "center",
                padding: "20px",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <h2
                style={{
                  fontSize: "24px",
                  margin: `0 0 ${titleGap}px 0`,
                  background: section.mainTitleColor || "#ffffff",
                  WebkitBackgroundClip: section.mainTitleColor?.includes(
                    "gradient",
                  )
                    ? "text"
                    : "unset",
                  WebkitTextFillColor: section.mainTitleColor?.includes(
                    "gradient",
                  )
                    ? "transparent"
                    : "unset",
                  color: section.mainTitleColor?.includes("gradient")
                    ? "transparent"
                    : section.mainTitleColor || "#ffffff",
                }}
              >
                {section.mainTitle || "Tiêu đề chính"}
              </h2>
              <h3
                style={{
                  fontSize: "16px",
                  margin: 0,
                  background: section.subTitleColor || "#94a3b8",
                  WebkitBackgroundClip: section.subTitleColor?.includes(
                    "gradient",
                  )
                    ? "text"
                    : "unset",
                  WebkitTextFillColor: section.subTitleColor?.includes(
                    "gradient",
                  )
                    ? "transparent"
                    : "unset",
                  color: section.subTitleColor?.includes("gradient")
                    ? "transparent"
                    : section.subTitleColor || "#94a3b8",
                }}
              >
                {section.subTitle || "Tiêu đề phụ nhỏ"}
              </h3>
            </div>

            {marginBottom > 0 && (
              <div
                style={{
                  height: `${marginBottom / 2}px`,
                  background:
                    "repeating-linear-gradient(45deg, rgba(255,255,255,0.05), rgba(255,255,255,0.05) 10px, transparent 10px, transparent 20px)",
                  borderTop: "1px dashed #64748b",
                }}
                title={`Margin Bottom: ${marginBottom}px`}
              />
            )}

            <div
              style={{
                height: "20px",
                background: "#334155",
                borderTop: "1px solid #475569",
                fontSize: "10px",
                color: "#94a3b8",
                textAlign: "center",
                lineHeight: "20px",
              }}
            >
              Block phía dưới
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitleBlock;
