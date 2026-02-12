import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaTrash,
  FaArrowUp,
  FaArrowDown,
  FaPlus,
  FaLayerGroup,
} from "react-icons/fa";

// Import các Blocks (Đường dẫn tương đối: ra ngoài 2 cấp -> vào components/blocks)
import HeroBlock from "../../components/blocks/HeroBlock";
import ARFeaturesBlock from "../../components/blocks/ARFeaturesBlock";

const API_URL = import.meta.env.VITE_API_URL;

// Cấu hình các loại Block
const BLOCK_TYPES = {
  HERO: {
    label: "Hero Banner (Ảnh lớn)",
    defaultData: {
      title: "TIÊU ĐỀ MỚI",
      subtitle: "Nhập mô tả sản phẩm ở đây...",
      bgImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa",
      buttonText: "Xem Thêm",
    },
  },
  AR_FEATURES: {
    label: "AR Features (Kiểu DJI)",
    defaultData: {
      tabs: [
        { id: 1, label: "Tính năng 1", desc: "Mô tả tính năng 1...", src: "" },
        { id: 2, label: "Tính năng 2", desc: "Mô tả tính năng 2...", src: "" },
      ],
    },
  },
};

const BLOCK_COMPONENTS = {
  HERO: HeroBlock,
  AR_FEATURES: ARFeaturesBlock,
};

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [loading, setLoading] = useState(false);

  // 1. Load dữ liệu cũ từ Server
  useEffect(() => {
    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setBlocks(res.data);
        }
      })
      .catch((err) => console.error("Lỗi tải layout:", err));
  }, [productId]);

  // 2. Thêm Block
  const addBlock = (type) => {
    const newBlock = {
      id: Date.now(),
      type,
      data: JSON.parse(JSON.stringify(BLOCK_TYPES[type].defaultData)), // Deep clone
    };
    setBlocks([...blocks, newBlock]);
    setSelectedBlockId(newBlock.id);

    // Tự động cuộn xuống dưới
    setTimeout(() => {
      const canvas = document.getElementById("canvas-area");
      if (canvas) canvas.scrollTop = canvas.scrollHeight;
    }, 100);
  };

  // 3. Update Data Block
  const updateBlockData = (id, newData) => {
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, data: newData } : b)));
  };

  // 4. Xóa Block
  const deleteBlock = (id) => {
    if (window.confirm("Xóa block này?")) {
      setBlocks(blocks.filter((b) => b.id !== id));
      if (selectedBlockId === id) setSelectedBlockId(null);
    }
  };

  // 5. Di chuyển Block
  const moveBlock = (index, direction) => {
    const newBlocks = [...blocks];
    if (direction === "up" && index > 0) {
      [newBlocks[index], newBlocks[index - 1]] = [
        newBlocks[index - 1],
        newBlocks[index],
      ];
    } else if (direction === "down" && index < newBlocks.length - 1) {
      [newBlocks[index], newBlocks[index + 1]] = [
        newBlocks[index + 1],
        newBlocks[index],
      ];
    }
    setBlocks(newBlocks);
  };

  // 6. Lưu xuống Server
  const saveLayout = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/product-manager/layout/${productId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ layout_data: blocks }),
        },
      );
      const result = await res.json();
      if (result.success) toast.success("Đã lưu thành công!");
      else toast.error("Lỗi khi lưu");
    } catch (err) {
      toast.error("Lỗi kết nối Server");
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER FORM CHỈNH SỬA (CỘT PHẢI) ---
  const renderProperties = () => {
    const block = blocks.find((b) => b.id === selectedBlockId);
    if (!block)
      return (
        <div style={{ padding: 20, color: "#888", textAlign: "center" }}>
          Chọn một block để chỉnh sửa
        </div>
      );

    const handleChange = (key, val) => {
      updateBlockData(block.id, { ...block.data, [key]: val });
    };

    return (
      <div style={{ padding: "20px" }}>
        <h4
          style={{
            borderBottom: "1px solid #eee",
            paddingBottom: 10,
            marginBottom: 15,
          }}
        >
          Sửa: {BLOCK_TYPES[block.type]?.label}
        </h4>

        {/* Form cho HERO */}
        {block.type === "HERO" && (
          <div className="form-stack">
            <label>Tiêu đề</label>
            <input
              className="prop-input"
              value={block.data.title}
              onChange={(e) => handleChange("title", e.target.value)}
            />

            <label>Mô tả phụ</label>
            <textarea
              className="prop-input"
              rows={3}
              value={block.data.subtitle}
              onChange={(e) => handleChange("subtitle", e.target.value)}
            />

            <label>Link Ảnh nền</label>
            <input
              className="prop-input"
              value={block.data.bgImage}
              onChange={(e) => handleChange("bgImage", e.target.value)}
            />

            <label>Text nút bấm</label>
            <input
              className="prop-input"
              value={block.data.buttonText}
              onChange={(e) => handleChange("buttonText", e.target.value)}
            />
          </div>
        )}

        {/* Form cho AR FEATURES */}
        {block.type === "AR_FEATURES" && (
          <div className="form-stack">
            <div style={{ fontSize: 12, color: "#666", marginBottom: 10 }}>
              Quản lý các Tabs tính năng:
            </div>
            {block.data.tabs.map((tab, idx) => (
              <div
                key={tab.id}
                style={{
                  background: "#f8f9fa",
                  padding: 10,
                  borderRadius: 6,
                  marginBottom: 10,
                  border: "1px solid #eee",
                }}
              >
                <div
                  style={{ fontWeight: "bold", marginBottom: 5, fontSize: 12 }}
                >
                  Tab #{idx + 1}
                </div>
                <input
                  className="prop-input-sm"
                  placeholder="Tên Tab"
                  value={tab.label}
                  onChange={(e) => {
                    const newTabs = [...block.data.tabs];
                    newTabs[idx].label = e.target.value;
                    handleChange("tabs", newTabs);
                  }}
                />
                <input
                  className="prop-input-sm"
                  placeholder="Link Ảnh/Video"
                  value={tab.src}
                  onChange={(e) => {
                    const newTabs = [...block.data.tabs];
                    newTabs[idx].src = e.target.value;
                    handleChange("tabs", newTabs);
                  }}
                />
                <textarea
                  className="prop-input-sm"
                  placeholder="Mô tả..."
                  rows={2}
                  value={tab.desc}
                  onChange={(e) => {
                    const newTabs = [...block.data.tabs];
                    newTabs[idx].desc = e.target.value;
                    handleChange("tabs", newTabs);
                  }}
                />
                <button
                  style={{
                    fontSize: 11,
                    color: "red",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                  onClick={() => {
                    const newTabs = block.data.tabs.filter(
                      (t) => t.id !== tab.id,
                    );
                    handleChange("tabs", newTabs);
                  }}
                >
                  Xóa Tab này
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const newTab = {
                  id: Date.now(),
                  label: "New Tab",
                  desc: "",
                  src: "",
                };
                handleChange("tabs", [...block.data.tabs, newTab]);
              }}
              style={{
                width: "100%",
                padding: 8,
                cursor: "pointer",
                border: "1px dashed #ccc",
                background: "white",
              }}
            >
              + Thêm Tab Mới
            </button>
          </div>
        )}

        <button
          onClick={() => deleteBlock(block.id)}
          style={{
            marginTop: 30,
            width: "100%",
            padding: 10,
            background: "#ffecec",
            color: "red",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          <FaTrash /> Xóa Block này
        </button>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        flexDirection: "column",
        background: "#f0f2f5",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          height: "60px",
          background: "white",
          borderBottom: "1px solid #ddd",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => navigate("/admin/products")}
            style={{
              border: "none",
              background: "none",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            <FaArrowLeft />
          </button>
          <h3 style={{ margin: 0 }}>Builder SP #{productId}</h3>
        </div>
        <button
          onClick={saveLayout}
          disabled={loading}
          style={{
            background: "#0050b8",
            color: "white",
            border: "none",
            padding: "8px 20px",
            borderRadius: 4,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <FaSave /> {loading ? "Đang lưu..." : "Lưu Trang"}
        </button>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* LEFT TOOLBOX */}
        <div
          style={{
            width: "250px",
            background: "white",
            borderRight: "1px solid #ddd",
            padding: 20,
          }}
        >
          <h4
            style={{
              marginTop: 0,
              color: "#666",
              fontSize: 13,
              textTransform: "uppercase",
            }}
          >
            Thư viện Block
          </h4>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              marginTop: 15,
            }}
          >
            {Object.keys(BLOCK_TYPES).map((type) => (
              <button
                key={type}
                onClick={() => addBlock(type)}
                style={{
                  padding: 15,
                  border: "1px solid #eee",
                  background: "#f9f9f9",
                  cursor: "pointer",
                  textAlign: "left",
                  borderRadius: 6,
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <FaPlus size={12} color="#0050b8" /> {BLOCK_TYPES[type].label}
              </button>
            ))}
          </div>
        </div>

        {/* CENTER CANVAS */}
        <div
          id="canvas-area"
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 40,
            scrollBehavior: "smooth",
          }}
          onClick={() => setSelectedBlockId(null)}
        >
          <div
            style={{
              maxWidth: "1200px",
              minHeight: "800px",
              margin: "0 auto",
              background: "white",
              boxShadow: "0 0 15px rgba(0,0,0,0.05)",
              borderRadius: 8,
            }}
          >
            {blocks.length === 0 && (
              <div
                style={{
                  height: 400,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ccc",
                }}
              >
                <FaLayerGroup size={40} style={{ marginBottom: 10 }} />
                <p>Trang trắng. Hãy chọn block bên trái để bắt đầu.</p>
              </div>
            )}

            {blocks.map((block, index) => {
              const Component = BLOCK_COMPONENTS[block.type];
              const isSelected = selectedBlockId === block.id;

              return (
                <div
                  key={block.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBlockId(block.id);
                  }}
                  style={{
                    position: "relative",
                    border: isSelected
                      ? "2px solid #0050b8"
                      : "2px solid transparent",
                    cursor: "pointer",
                  }}
                >
                  {/* Action Bar */}
                  {isSelected && (
                    <div
                      style={{
                        position: "absolute",
                        right: 0,
                        top: -32,
                        background: "#0050b8",
                        display: "flex",
                        borderRadius: "4px 4px 0 0",
                        zIndex: 20,
                      }}
                    >
                      <button
                        title="Lên"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(index, "up");
                        }}
                        style={actionBtnStyle}
                      >
                        <FaArrowUp />
                      </button>
                      <button
                        title="Xuống"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(index, "down");
                        }}
                        style={actionBtnStyle}
                      >
                        <FaArrowDown />
                      </button>
                      <button
                        title="Xóa"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteBlock(block.id);
                        }}
                        style={{ ...actionBtnStyle, background: "#ff4d4f" }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  )}

                  {/* Render Component */}
                  <div style={{ pointerEvents: "none" }}>
                    {Component ? (
                      <Component data={block.data} />
                    ) : (
                      <div>Unknown Block</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PROPERTIES */}
        <div
          style={{
            width: "320px",
            background: "white",
            borderLeft: "1px solid #ddd",
            overflowY: "auto",
          }}
        >
          {renderProperties()}
        </div>
      </div>

      <style>{`
        .prop-input { width: 100%; padding: 8px; border: 1px solid #ddd; borderRadius: 4px; margin-bottom: 15px; display: block; box-sizing: border-box; }
        .prop-input-sm { width: 100%; padding: 6px; border: 1px solid #ddd; borderRadius: 4px; margin-bottom: 5px; box-sizing: border-box; font-size: 13px; }
        label { display: block; font-size: 12px; font-weight: bold; margin-bottom: 5px; color: #555; text-transform: uppercase; }
        .form-stack { display: flex; flexDirection: column; }
      `}</style>
    </div>
  );
}

const actionBtnStyle = {
  border: "none",
  background: "transparent",
  color: "white",
  padding: "8px 12px",
  cursor: "pointer",
};
