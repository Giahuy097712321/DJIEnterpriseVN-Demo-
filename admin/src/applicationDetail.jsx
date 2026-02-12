import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave, FaArrowLeft, FaPlus, FaTrash } from "react-icons/fa";

const API_URL = import.meta.env.VITE_API_URL;

const ApplicationDetail = () => {
  const { subSlug } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // State lưu toàn bộ dữ liệu trang
  const [data, setData] = useState({
    id: null,
    hero: { title: "", subtitle: "", image: "" },
    painpoints: [], // Mảng string
    advantages: [], // Mảng string
    solutions: [], // Mảng object
  });

  // --- 1. FETCH DATA ---
  useEffect(() => {
    if (!subSlug) return;
    const fetchData = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/applications/details/${subSlug}`,
        );
        const result = await res.json();
        if (result.success) {
          setData(result.data);
        } else {
          toast.error(result.message || "Không tìm thấy dữ liệu");
        }
      } catch (err) {
        console.error(err);
        toast.error("Lỗi tải dữ liệu chi tiết");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [subSlug]);

  // --- 2. HANDLERS ---

  // Hero
  const handleHeroChange = (field, value) => {
    setData((prev) => ({ ...prev, hero: { ...prev.hero, [field]: value } }));
  };

  // Pain Points (Mảng string)
  const handlePainPointChange = (index, value) => {
    const newArr = [...data.painpoints];
    newArr[index] = value;
    setData((prev) => ({ ...prev, painpoints: newArr }));
  };
  const addPainPoint = () =>
    setData((prev) => ({ ...prev, painpoints: [...prev.painpoints, ""] }));
  const removePainPoint = (index) => {
    const newArr = data.painpoints.filter((_, i) => i !== index);
    setData((prev) => ({ ...prev, painpoints: newArr }));
  };

  // Advantages (Mảng string)
  const handleAdvantageChange = (index, value) => {
    const newArr = [...data.advantages];
    newArr[index] = value;
    setData((prev) => ({ ...prev, advantages: newArr }));
  };
  const addAdvantage = () =>
    setData((prev) => ({ ...prev, advantages: [...prev.advantages, ""] }));
  const removeAdvantage = (index) => {
    const newArr = data.advantages.filter((_, i) => i !== index);
    setData((prev) => ({ ...prev, advantages: newArr }));
  };

  // Solutions (Mảng object phức tạp)
  const addSolution = () => {
    const newSol = {
      id: `new-${Date.now()}`,
      tabLabel: "Tab Mới",
      title: "",
      desc: "",
      bgImage: "",
      features: [],
      details: { drone: {}, payload: [], workflow: [] },
    };
    setData((prev) => ({ ...prev, solutions: [...prev.solutions, newSol] }));
  };

  const removeSolution = (index) => {
    if (!window.confirm("Xóa giải pháp này?")) return;
    const newArr = data.solutions.filter((_, i) => i !== index);
    setData((prev) => ({ ...prev, solutions: newArr }));
  };

  const updateSolution = (index, field, value) => {
    const newArr = [...data.solutions];
    newArr[index] = { ...newArr[index], [field]: value };
    setData((prev) => ({ ...prev, solutions: newArr }));
  };

  // --- 3. SUBMIT ---
  const handleSave = async () => {
    if (!data.id) return toast.error("Không xác định được ID ứng dụng");
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/applications/update/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Lưu thay đổi thành công!");
      } else {
        toast.error(result.message || "Lưu thất bại");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi kết nối server");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Đang tải dữ liệu...</div>;

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            cursor: "pointer",
            padding: "8px 15px",
            border: "1px solid #ddd",
            background: "#fff",
            borderRadius: 4,
          }}
        >
          <FaArrowLeft /> Quay lại
        </button>
        <h2 style={{ margin: 0 }}>Biên tập: {data.hero.title}</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            padding: "10px 20px",
            background: "#0070f0",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <FaSave /> {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
        </button>
      </div>

      {/* 1. HERO SECTION */}
      <div
        className="card-section"
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 8,
          marginBottom: 20,
          boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
        }}
      >
        <h3
          style={{
            borderBottom: "1px solid #eee",
            paddingBottom: 10,
            marginTop: 0,
          }}
        >
          1. Hero Banner (Đầu trang)
        </h3>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        >
          <div>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: 500 }}
            >
              Tiêu đề lớn
            </label>
            <input
              style={{
                width: "100%",
                padding: 8,
                border: "1px solid #ddd",
                borderRadius: 4,
              }}
              value={data.hero.title}
              onChange={(e) => handleHeroChange("title", e.target.value)}
            />
          </div>
          <div>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: 500 }}
            >
              Link Ảnh nền
            </label>
            <input
              style={{
                width: "100%",
                padding: 8,
                border: "1px solid #ddd",
                borderRadius: 4,
              }}
              value={data.hero.image}
              onChange={(e) => handleHeroChange("image", e.target.value)}
            />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: 500 }}
            >
              Mô tả ngắn
            </label>
            <textarea
              rows={3}
              style={{
                width: "100%",
                padding: 8,
                border: "1px solid #ddd",
                borderRadius: 4,
              }}
              value={data.hero.subtitle}
              onChange={(e) => handleHeroChange("subtitle", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 2. PAIN POINTS & ADVANTAGES */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
          marginBottom: 20,
        }}
      >
        {/* Pain Points */}
        <div
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 8,
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
          }}
        >
          <h3 style={{ marginTop: 0 }}>2. Điểm yếu / Thách thức</h3>
          {data.painpoints.map((item, idx) => (
            <div
              key={idx}
              style={{ display: "flex", gap: 10, marginBottom: 10 }}
            >
              <input
                style={{
                  flex: 1,
                  padding: 8,
                  border: "1px solid #ddd",
                  borderRadius: 4,
                }}
                value={item}
                onChange={(e) => handlePainPointChange(idx, e.target.value)}
                placeholder={`Thách thức #${idx + 1}`}
              />
              <button
                onClick={() => removePainPoint(idx)}
                style={{
                  color: "red",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                }}
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            onClick={addPainPoint}
            style={{
              color: "#0070f0",
              background: "none",
              border: "1px dashed #0070f0",
              padding: "5px 10px",
              borderRadius: 4,
              cursor: "pointer",
              width: "100%",
            }}
          >
            + Thêm dòng
          </button>
        </div>

        {/* Advantages */}
        <div
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 8,
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
          }}
        >
          <h3 style={{ marginTop: 0 }}>3. Điểm mạnh / Lợi ích</h3>
          {data.advantages.map((item, idx) => (
            <div
              key={idx}
              style={{ display: "flex", gap: 10, marginBottom: 10 }}
            >
              <input
                style={{
                  flex: 1,
                  padding: 8,
                  border: "1px solid #ddd",
                  borderRadius: 4,
                }}
                value={item}
                onChange={(e) => handleAdvantageChange(idx, e.target.value)}
                placeholder={`Lợi ích #${idx + 1}`}
              />
              <button
                onClick={() => removeAdvantage(idx)}
                style={{
                  color: "red",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                }}
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            onClick={addAdvantage}
            style={{
              color: "#0070f0",
              background: "none",
              border: "1px dashed #0070f0",
              padding: "5px 10px",
              borderRadius: 4,
              cursor: "pointer",
              width: "100%",
            }}
          >
            + Thêm dòng
          </button>
        </div>
      </div>

      {/* 3. SOLUTIONS */}
      <div
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 8,
          boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 15,
          }}
        >
          <h3 style={{ margin: 0 }}>4. Giải pháp chi tiết (Tabs)</h3>
          <button
            onClick={addSolution}
            style={{
              background: "#28a745",
              color: "white",
              border: "none",
              padding: "8px 15px",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            <FaPlus /> Thêm Giải Pháp
          </button>
        </div>

        {data.solutions.length === 0 && (
          <p style={{ color: "#999", textAlign: "center" }}>
            Chưa có giải pháp nào.
          </p>
        )}

        {data.solutions.map((sol, idx) => (
          <div
            key={sol.id}
            style={{
              border: "1px solid #eee",
              borderRadius: 8,
              padding: 15,
              marginBottom: 20,
              background: "#f9f9f9",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <strong>Giải pháp #{idx + 1}</strong>
              <button
                onClick={() => removeSolution(idx)}
                style={{
                  color: "red",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                }}
              >
                <FaTrash /> Xóa khối này
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 2fr",
                gap: 15,
                marginBottom: 15,
              }}
            >
              <div>
                <label
                  style={{ display: "block", fontSize: 12, fontWeight: 600 }}
                >
                  Tên Tab
                </label>
                <input
                  style={{ width: "100%", padding: 6 }}
                  value={sol.tabLabel}
                  onChange={(e) =>
                    updateSolution(idx, "tabLabel", e.target.value)
                  }
                />
              </div>
              <div>
                <label
                  style={{ display: "block", fontSize: 12, fontWeight: 600 }}
                >
                  Tiêu đề nội dung
                </label>
                <input
                  style={{ width: "100%", padding: 6 }}
                  value={sol.title}
                  onChange={(e) => updateSolution(idx, "title", e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: 15 }}>
              <label
                style={{ display: "block", fontSize: 12, fontWeight: 600 }}
              >
                Mô tả giải pháp
              </label>
              <textarea
                rows={3}
                style={{ width: "100%", padding: 6 }}
                value={sol.desc}
                onChange={(e) => updateSolution(idx, "desc", e.target.value)}
              />
            </div>

            <div style={{ marginBottom: 15 }}>
              <label
                style={{ display: "block", fontSize: 12, fontWeight: 600 }}
              >
                Ảnh nền (Background)
              </label>
              <input
                style={{ width: "100%", padding: 6 }}
                value={sol.bgImage}
                onChange={(e) => updateSolution(idx, "bgImage", e.target.value)}
                placeholder="https://..."
              />
            </div>

            {/* Note: Features, Drone Info, Payload Info could be expanded here if needed */}
            <div style={{ fontSize: 12, color: "#666", fontStyle: "italic" }}>
              * Các thông tin chi tiết (Drone, Payload, Workflow) hiện tại cần
              chỉnh sửa qua JSON hoặc mở rộng form này sau.
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicationDetail;
