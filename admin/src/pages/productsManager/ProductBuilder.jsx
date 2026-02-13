import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaSave,
  FaTrash,
  FaArrowLeft,
  FaLayerGroup,
  FaImage,
} from "react-icons/fa";

// Import file CSS vừa tạo
import "./ProductBuilder.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load dữ liệu
  useEffect(() => {
    if (!productId || productId === "undefined") return;
    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setSections(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch((err) => console.error("Lỗi tải layout:", err));
  }, [productId]);

  // Thêm mới
  const addSection = () => {
    setSections([
      ...sections,
      { id: Date.now(), title: "", description: "", image: "" },
    ]);
  };

  // Cập nhật
  const updateSection = (index, field, value) => {
    const newSections = [...sections];
    newSections[index][field] = value;
    setSections(newSections);
  };

  // Xóa
  const removeSection = (index) => {
    if (window.confirm("Bạn có chắc muốn xóa khối này?")) {
      setSections(sections.filter((_, i) => i !== index));
    }
  };

  // Lưu
  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/product-manager/layout/${productId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ layout_data: sections }),
        },
      );
      const result = await res.json();
      if (res.ok && result.success)
        toast.success("Đã lưu thiết kế thành công!");
      else toast.error("Lỗi khi lưu");
    } catch (err) {
      toast.error("Lỗi kết nối server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-container">
      {/* HEADER */}
      <div className="pb-header">
        <div className="pb-header-left">
          <button onClick={() => navigate(-1)} className="pb-back-btn">
            <FaArrowLeft />
          </button>
          <h3 className="pb-title">Thiết kế Zigzag (SP #{productId})</h3>
        </div>
        <button onClick={handleSave} disabled={loading} className="pb-save-btn">
          <FaSave /> {loading ? "Đang lưu..." : "LƯU THAY ĐỔI"}
        </button>
      </div>

      <div className="pb-main-content">
        {/* CỘT TRÁI */}
        <div className="pb-sidebar">
          <button onClick={addSection} className="pb-add-btn">
            <FaPlus /> Thêm Khối Nội Dung
          </button>

          <div style={{ flex: 1 }}>
            {sections.map((sec, idx) => (
              <div key={sec.id} className="pb-section-item">
                <strong>#{idx + 1}</strong> {sec.title || "(Chưa nhập tiêu đề)"}
              </div>
            ))}
            {sections.length === 0 && (
              <p
                style={{ textAlign: "center", color: "#ccc", fontSize: "13px" }}
              >
                Chưa có khối nào
              </p>
            )}
          </div>
        </div>

        {/* CỘT PHẢI */}
        <div className="pb-editor-area">
          <div style={{ maxWidth: "900px", margin: "0 auto" }}>
            {sections.length === 0 ? (
              <div className="pb-empty-state">
                <FaLayerGroup size={60} style={{ marginBottom: "20px" }} />
                <h3>Bắt đầu thiết kế</h3>
                <p>Nhấn nút "Thêm Khối Nội Dung" ở cột bên trái để bắt đầu.</p>
              </div>
            ) : (
              sections.map((section, index) => (
                <div key={section.id} className="pb-section-card">
                  {/* Card Header */}
                  <div className="pb-card-header">
                    <span className="pb-card-title">
                      KHỐI NỘI DUNG #{index + 1}
                    </span>
                    <button
                      onClick={() => removeSection(index)}
                      className="pb-delete-btn"
                    >
                      <FaTrash /> Xóa khối này
                    </button>
                  </div>

                  {/* Form 2 cột */}
                  <div className="pb-grid-2">
                    {/* Cột Nội dung */}
                    <div>
                      <label className="pb-label">TIÊU ĐỀ</label>
                      <input
                        className="pb-input"
                        value={section.title}
                        onChange={(e) =>
                          updateSection(index, "title", e.target.value)
                        }
                        placeholder="VD: Tính năng nổi bật..."
                      />

                      <label className="pb-label">MÔ TẢ (Mỗi dòng một ý)</label>
                      <textarea
                        className="pb-textarea"
                        rows="6"
                        value={section.description}
                        onChange={(e) =>
                          updateSection(index, "description", e.target.value)
                        }
                        placeholder="- Dòng 1&#10;- Dòng 2&#10;- Dòng 3"
                      />
                    </div>

                    {/* Cột Hình ảnh */}
                    <div>
                      <label className="pb-label">URL HÌNH ẢNH</label>
                      <input
                        className="pb-input"
                        value={section.image}
                        onChange={(e) =>
                          updateSection(index, "image", e.target.value)
                        }
                        placeholder="https://..."
                      />

                      <div className="pb-image-preview">
                        {section.image ? (
                          <img
                            src={section.image}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                            }}
                            onError={(e) => (e.target.style.display = "none")}
                          />
                        ) : (
                          <div style={{ textAlign: "center", color: "#ccc" }}>
                            <FaImage size={30} />
                            <p style={{ fontSize: "12px" }}>Preview ảnh</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
