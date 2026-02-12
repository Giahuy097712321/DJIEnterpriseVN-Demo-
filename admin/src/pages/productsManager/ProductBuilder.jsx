import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaPlus,
  FaLayerGroup,
  FaTrash,
} from "react-icons/fa";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Component con nội bộ để tránh lỗi import
const HeroBlock = ({ data }) => (
  <div
    style={{
      height: "300px",
      background: "#333 url(" + data.bgImage + ") center/cover",
      color: "#fff",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <h2>{data.title || "TIÊU ĐỀ"}</h2>
    <p>{data.subtitle}</p>
  </div>
);

const BLOCK_COMPONENTS = { HERO: HeroBlock };

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [blocks, setBlocks] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    // SỬA LỖI: Chỉ gọi API khi productId có giá trị thực
    if (!productId || productId === "undefined") return;

    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setBlocks(res.data || []);
      })
      .catch((err) => console.error("Lỗi tải layout:", err));
  }, [productId]);

  const addBlock = (type) => {
    const newBlock = {
      id: Date.now(),
      type,
      data: { title: "Tiêu đề mới", bgImage: "" },
    };
    setBlocks([...blocks, newBlock]);
    setSelectedId(newBlock.id);
  };

  const saveLayout = async () => {
    if (!productId) return;
    try {
      const res = await fetch(
        `${API_URL}/api/product-manager/layout/${productId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ layout_data: blocks }),
        },
      );
      if (res.ok) toast.success("Đã lưu thiết kế!");
    } catch (err) {
      toast.error("Lỗi lưu trang");
    }
  };

  return (
    <div style={{ display: "flex", height: "100%", background: "#f0f2f5" }}>
      <div
        style={{
          width: "250px",
          background: "#fff",
          padding: "20px",
          borderRight: "1px solid #ddd",
        }}
      >
        <button onClick={() => navigate(-1)}>
          <FaArrowLeft /> Quay lại
        </button>
        <button
          onClick={() => addBlock("HERO")}
          style={{ width: "100%", marginTop: "20px" }}
        >
          <FaPlus /> Thêm Hero
        </button>
        <button
          onClick={saveLayout}
          style={{
            width: "100%",
            marginTop: "20px",
            background: "#0050b8",
            color: "#fff",
          }}
        >
          <FaSave /> LƯU TRANG
        </button>
      </div>
      <div style={{ flex: 1, padding: "20px", overflowY: "auto" }}>
        <div
          style={{
            background: "#fff",
            minHeight: "500px",
            maxWidth: "800px",
            margin: "0 auto",
            boxShadow: "0 0 10px rgba(0,0,0,0.1)",
          }}
        >
          {blocks.length === 0 ? (
            <p style={{ textAlign: "center", padding: "50px" }}>Trang trống</p>
          ) : (
            blocks.map((b) => {
              const Comp = BLOCK_COMPONENTS[b.type];
              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  style={{
                    border: selectedId === b.id ? "2px solid blue" : "none",
                  }}
                >
                  <Comp data={b.data} />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
