import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaSave,
  FaTrash,
  FaArrowLeft,
  FaLayerGroup,
  FaImage,
  FaCloudUploadAlt,
  FaList,
  FaHeading,
  FaVideo,
} from "react-icons/fa";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

import "./ProductBuilder.css";

const API_URL = "http://localhost:5000";

// --- HELPER FUNCTIONS ---
const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const getMediaType = (url) => {
  if (!url) return "none";
  if (url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) || url.startsWith("data:video"))
    return "video";
  if (url.match(/(youtube\.com|youtu\.be)/i)) return "youtube";
  return "image";
};

// --- COMPONENT PREVIEW VIDEO ---
const PreviewVideo = ({ src }) => {
  const videoRef = useRef(null);
  const [showReplay, setShowReplay] = useState(false);

  const handleEnded = () => setShowReplay(true);

  const handleReplay = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setShowReplay(false);
    }
  };

  return (
    <div className="pb-video-container">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        onEnded={handleEnded}
        className="pb-media-element"
      />
      {showReplay && (
        <button
          type="button"
          onClick={handleReplay}
          className="pb-replay-btn"
          title="Phát lại"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
          </svg>
        </button>
      )}
    </div>
  );
};

// Quill Modules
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
  "strike",
  "list",
  "bullet",
  "link",
];

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);

  const sectionRefs = useRef({});
  const fileInputRef = useRef(null);
  const [activeSectionIndex, setActiveSectionIndex] = useState(null);
  const [activeTabIndex, setActiveTabIndex] = useState(null);

  useEffect(() => {
    if (!productId) return;
    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setSections(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => console.error("Lỗi tải layout:", err));
  }, [productId]);

  const scrollToSection = (id) => {
    const element = sectionRefs.current[id];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.style.transition = "box-shadow 0.3s";
      element.style.boxShadow = "0 0 0 4px rgba(0, 80, 184, 0.2)";
      setTimeout(() => {
        element.style.boxShadow = "0 4px 6px rgba(0,0,0,0.02)";
      }, 1000);
    }
  };

  const addSection = (type = "zigzag") => {
    const newId = Date.now();
    const newSection =
      type === "tab_feature"
        ? {
            id: newId,
            type: "tab_feature",
            title: "Tính năng nổi bật",
            tabs: [
              {
                id: Date.now() + 1,
                label: "Tab 1",
                description: "",
                image: "",
              },
            ],
          }
        : { id: newId, type: "zigzag", title: "", description: "", image: "" };

    setSections([...sections, newSection]);
    setTimeout(() => scrollToSection(newId), 100);
  };

  const updateSection = (index, field, value) => {
    const newSections = [...sections];
    newSections[index][field] = value;
    setSections(newSections);
  };

  const removeSection = (index) => {
    if (window.confirm("Bạn có chắc muốn xóa khối này?")) {
      delete sectionRefs.current[sections[index].id];
      setSections(sections.filter((_, i) => i !== index));
    }
  };

  // Tab Logic
  const addTab = (idx) => {
    const newSections = [...sections];
    newSections[idx].tabs.push({
      id: Date.now(),
      label: `Tab ${newSections[idx].tabs.length + 1}`,
      description: "",
      image: "",
    });
    setSections(newSections);
  };
  const updateTab = (sIdx, tIdx, field, val) => {
    const newSections = [...sections];
    newSections[sIdx].tabs[tIdx][field] = val;
    setSections(newSections);
  };
  const removeTab = (sIdx, tIdx) => {
    const newSections = [...sections];
    if (newSections[sIdx].tabs.length > 1) {
      newSections[sIdx].tabs.splice(tIdx, 1);
      setSections(newSections);
    } else toast.warning("Cần ít nhất 1 tab!");
  };

  // File Upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (activeTabIndex !== null)
        updateTab(activeSectionIndex, activeTabIndex, "image", reader.result);
      else updateSection(activeSectionIndex, "image", reader.result);
      toast.success("Tải ảnh thành công!");
      e.target.value = null;
      setActiveTabIndex(null);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileUpload = (sIdx, tIdx = null) => {
    setActiveSectionIndex(sIdx);
    setActiveTabIndex(tIdx);
    fileInputRef.current.click();
  };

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
      const data = await res.json();
      if (data.success) toast.success("Đã lưu thiết kế!");
      else toast.error("Lỗi khi lưu");
    } catch {
      toast.error("Lỗi kết nối server");
    }
    setLoading(false);
  };

  // --- RENDER PREVIEW ---
  const renderMediaPreview = (url, onDelete) => {
    const type = getMediaType(url);
    const ytId = type === "youtube" ? getYouTubeId(url) : null;
    let previewClass = "pb-media-preview-box";
    if (type === "image") previewClass += " is-image";
    if (type === "video") previewClass += " is-video";

    return (
      <div className={previewClass}>
        {type === "video" && <PreviewVideo src={url} />}
        {type === "youtube" && ytId && (
          <div className="pb-youtube-wrapper">
            <iframe
              src={`https://www.youtube.com/embed/${ytId}`}
              frameBorder="0"
              allowFullScreen
              title="Preview"
              className="pb-youtube-iframe"
            ></iframe>
          </div>
        )}
        {type === "image" && (
          <img
            src={url}
            className="pb-media-image"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://via.placeholder.com/300?text=Lỗi+Ảnh";
            }}
          />
        )}
        {type === "none" && (
          <div className="pb-media-empty">
            <FaImage size={30} />
            <p>Chưa có file</p>
          </div>
        )}
        {type !== "none" && (
          <button onClick={onDelete} className="pb-remove-media-btn">
            ✕
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="pb-container">
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />

      {/* HEADER */}
      <div className="pb-header">
        <div className="pb-header-left">
          <button onClick={() => navigate(-1)} className="pb-back-btn">
            <FaArrowLeft />
          </button>
          <h3 className="pb-title">Thiết kế SP #{productId}</h3>
        </div>
        <button onClick={handleSave} disabled={loading} className="pb-save-btn">
          <FaSave /> {loading ? "Đang lưu..." : "LƯU THAY ĐỔI"}
        </button>
      </div>

      <div className="pb-main-content">
        {/* SIDEBAR */}
        <div className="pb-sidebar">
          <div className="pb-btn-group">
            <button onClick={() => addSection("zigzag")} className="pb-add-btn">
              <FaList /> Zigzag
            </button>
            <button
              onClick={() => addSection("tab_feature")}
              className="pb-add-btn"
            >
              <FaHeading /> Tab AR
            </button>
          </div>
          <div style={{ flex: 1 }}>
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="pb-section-item"
                onClick={() => scrollToSection(sec.id)}
                style={{
                  borderLeft:
                    sec.type === "tab_feature"
                      ? "4px solid #FFCA05"
                      : "4px solid #0050b8",
                }}
              >
                <div className="pb-section-type">
                  {sec.type === "tab_feature" ? "TAB FEATURE" : "ZIGZAG"}
                </div>
                <strong>#{idx + 1}</strong> {sec.title || "(Chưa nhập tiêu đề)"}
              </div>
            ))}
          </div>
        </div>

        {/* EDITOR AREA */}
        <div className="pb-editor-area">
          <div className="pb-editor-container">
            {sections.length === 0 ? (
              <div className="pb-empty-state">
                <FaLayerGroup size={60} style={{ marginBottom: 20 }} />
                <h3>Bắt đầu thiết kế</h3>
              </div>
            ) : (
              sections.map((section, index) => (
                <div
                  key={section.id}
                  ref={(el) => (sectionRefs.current[section.id] = el)}
                  className="pb-section-card"
                >
                  <div className="pb-card-header">
                    <span className="pb-card-title">
                      KHỐI #{index + 1}:{" "}
                      {section.type === "tab_feature"
                        ? "GIAO DIỆN TAB"
                        : "ZIGZAG"}
                    </span>
                    <button
                      onClick={() => removeSection(index)}
                      className="pb-delete-btn"
                    >
                      <FaTrash /> Xóa khối
                    </button>
                  </div>

                  {/* ZIGZAG FORM */}
                  {(!section.type || section.type === "zigzag") && (
                    <div className="pb-grid-2">
                      <div>
                        <label className="pb-label">TIÊU ĐỀ</label>
                        <input
                          className="pb-input"
                          value={section.title}
                          onChange={(e) =>
                            updateSection(index, "title", e.target.value)
                          }
                          placeholder="Tiêu đề..."
                        />
                        <label className="pb-label">NỘI DUNG</label>
                        <div className="pb-quill-wrapper">
                          <ReactQuill
                            theme="snow"
                            value={section.description}
                            onChange={(val) =>
                              updateSection(index, "description", val)
                            }
                            modules={modules}
                            formats={formats}
                            style={{ height: "200px", marginBottom: "50px" }}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="pb-label">HÌNH ẢNH / VIDEO</label>
                        {renderMediaPreview(section.image, () =>
                          updateSection(index, "image", ""),
                        )}
                        <div className="pb-upload-area">
                          <button
                            className="pb-upload-btn-block"
                            onClick={() => triggerFileUpload(index)}
                          >
                            <FaCloudUploadAlt /> Upload File
                          </button>
                          <input
                            className="pb-url-input"
                            value={section.image}
                            onChange={(e) =>
                              updateSection(index, "image", e.target.value)
                            }
                            placeholder="Dán URL YouTube/Ảnh..."
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB FEATURE FORM */}
                  {section.type === "tab_feature" && (
                    <div>
                      <div style={{ marginBottom: "30px" }}>
                        <label className="pb-label">TIÊU ĐỀ LỚN</label>
                        <input
                          className="pb-input large"
                          value={section.title}
                          onChange={(e) =>
                            updateSection(index, "title", e.target.value)
                          }
                        />
                      </div>
                      <label className="pb-label">QUẢN LÝ CÁC TAB</label>
                      {section.tabs.map((tab, tIndex) => (
                        <div key={tab.id} className="pb-tab-card">
                          <div className="pb-tab-header">
                            <strong style={{ color: "#0050b8" }}>
                              TAB #{tIndex + 1}
                            </strong>
                            <button
                              onClick={() => removeTab(index, tIndex)}
                              className="pb-delete-btn"
                            >
                              <FaTrash /> Xóa
                            </button>
                          </div>
                          <div className="pb-grid-2">
                            <div>
                              <label className="pb-label">TÊN NÚT TAB</label>
                              <input
                                className="pb-input"
                                value={tab.label}
                                onChange={(e) =>
                                  updateTab(
                                    index,
                                    tIndex,
                                    "label",
                                    e.target.value,
                                  )
                                }
                              />
                              <label className="pb-label">MÔ TẢ NGẮN</label>
                              <textarea
                                className="pb-textarea"
                                rows="4"
                                value={tab.description}
                                onChange={(e) =>
                                  updateTab(
                                    index,
                                    tIndex,
                                    "description",
                                    e.target.value,
                                  )
                                }
                              />
                            </div>
                            <div>
                              <label className="pb-label">MEDIA</label>
                              {renderMediaPreview(tab.image, () =>
                                updateTab(index, tIndex, "image", ""),
                              )}
                              <div className="pb-upload-area">
                                <button
                                  className="pb-upload-btn-block"
                                  onClick={() =>
                                    triggerFileUpload(index, tIndex)
                                  }
                                >
                                  <FaCloudUploadAlt /> Upload File
                                </button>
                                <input
                                  className="pb-url-input"
                                  value={tab.image}
                                  onChange={(e) =>
                                    updateTab(
                                      index,
                                      tIndex,
                                      "image",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="Dán URL YouTube/Ảnh..."
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => addTab(index)}
                        className="pb-add-tab-btn"
                      >
                        <FaPlus /> Thêm Tab Mới
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
