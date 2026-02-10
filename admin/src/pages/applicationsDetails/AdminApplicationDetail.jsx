import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaTrash,
  FaPlus,
  FaDesktop,
  FaMobileAlt,
} from "react-icons/fa";

// Import CSS mới
import "./applicationEditor.css";

const API_URL = import.meta.env.VITE_API_URL;

const AdminApplicationDetail = () => {
  const { subSlug } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(""); // ID của giải pháp đang chọn để sửa

  // --- 1. LOAD DỮ LIỆU ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/applications/details/${subSlug}`,
        );
        const result = await res.json();
        if (result.success) {
          const data = result.data;
          // Đảm bảo dữ liệu không bị null
          if (!data.painpoints) data.painpoints = [];
          if (!data.advantages) data.advantages = [];
          if (!data.solutions) data.solutions = [];

          setFormData(data);
          if (data.solutions.length > 0) setActiveTab(data.solutions[0].id);
        } else {
          toast.error("Không tải được dữ liệu");
        }
      } catch (err) {
        toast.error("Lỗi kết nối");
      } finally {
        setLoading(false);
      }
    };
    if (subSlug) fetchData();
  }, [subSlug]);

  // --- 2. HANDLERS (XỬ LÝ DỮ LIỆU) ---

  // Update Hero
  const handleHeroChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      hero: { ...prev.hero, [field]: value },
    }));
  };

  // Update Array (Painpoints/Advantages)
  const handleArrayChange = (type, index, value) => {
    const newList = [...formData[type]];
    newList[index] = value;
    setFormData((prev) => ({ ...prev, [type]: newList }));
  };
  const addArrayItem = (type) => {
    setFormData((prev) => ({
      ...prev,
      [type]: [...prev[type], "Nội dung mới..."],
    }));
  };
  const removeArrayItem = (type, index) => {
    setFormData((prev) => ({
      ...prev,
      [type]: formData[type].filter((_, i) => i !== index),
    }));
  };

  // --- XỬ LÝ SOLUTIONS (PHỨC TẠP NHẤT) ---
  const currentSolIndex = formData?.solutions?.findIndex(
    (s) => s.id === activeTab,
  );
  const currentSol =
    currentSolIndex !== -1 ? formData?.solutions[currentSolIndex] : null;

  const handleSolChange = (field, value) => {
    if (!currentSol) return;
    const newSols = [...formData.solutions];
    newSols[currentSolIndex] = { ...newSols[currentSolIndex], [field]: value };
    setFormData((prev) => ({ ...prev, solutions: newSols }));
  };

  // Xử lý các mảng con trong Solution (Features, Workflow...)
  const handleSolNestedArrayChange = (arrayName, index, field, value) => {
    // Nếu field null nghĩa là mảng string đơn giản (Features)
    // Nếu field có giá trị nghĩa là mảng object (Workflow, Payload)
    const newSols = [...formData.solutions];
    const targetArray = [...newSols[currentSolIndex][arrayName]]; // features hoặc details.workflow...

    // Logic cho Features (mảng string)
    if (arrayName === "features") {
      newSols[currentSolIndex].features[index] = value;
    } else {
      // Logic cho Workflow/Payload (mảng object nằm trong details)
      // Lưu ý: Cấu trúc data cũ của bạn: details: { payload: [], workflow: [] }
      if (!newSols[currentSolIndex].details)
        newSols[currentSolIndex].details = { payload: [], workflow: [] };
      if (!newSols[currentSolIndex].details[arrayName])
        newSols[currentSolIndex].details[arrayName] = [];

      newSols[currentSolIndex].details[arrayName][index] = {
        ...newSols[currentSolIndex].details[arrayName][index],
        [field]: value,
      };
    }
    setFormData((prev) => ({ ...prev, solutions: newSols }));
  };

  const addSol = () => {
    const newId = `new-${Date.now()}`;
    const newSol = {
      id: newId,
      tabLabel: "Giải pháp Mới",
      title: "Tiêu đề...",
      desc: "Mô tả...",
      bgImage: "",
      features: [],
      details: { drone: {}, payload: [], workflow: [] },
    };
    setFormData((prev) => ({
      ...prev,
      solutions: [...prev.solutions, newSol],
    }));
    setActiveTab(newId);
  };

  const removeSol = (id) => {
    if (!window.confirm("Xóa giải pháp này?")) return;
    const newSols = formData.solutions.filter((s) => s.id !== id);
    setFormData((prev) => ({ ...prev, solutions: newSols }));
    if (newSols.length > 0) setActiveTab(newSols[0].id);
    else setActiveTab("");
  };

  // --- SAVE ---
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(
        `${API_URL}/api/applications/update/${formData.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      const result = await res.json();
      if (result.success) toast.success("Đã lưu thành công!");
      else toast.error(result.message);
    } catch (e) {
      toast.error("Lỗi lưu dữ liệu");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="app-editor-wrapper">Đang tải...</div>;
  if (!formData)
    return <div className="app-editor-wrapper">Không tìm thấy dữ liệu</div>;

  return (
    <div className="app-editor-wrapper">
      {/* HEADER */}
      <div className="editor-header">
        <div>
          <button
            className="btn-back"
            onClick={() => navigate(-1)}
            style={{ marginBottom: 10 }}
          >
            <FaArrowLeft /> Quay lại
          </button>
          <h2>Biên tập: {formData.hero.title}</h2>
        </div>
        <button className="btn-save" onClick={handleSave} disabled={saving}>
          <FaSave /> {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
        </button>
      </div>

      <div className="editor-layout">
        {/* === CỘT TRÁI: FORM NHẬP LIỆU === */}
        <div className="editor-left-column">
          {/* CARD 1: HERO SECTION */}
          <div className="editor-card">
            <h3 className="card-title">Phần mở đầu (Hero Section)</h3>
            <div className="form-group">
              <label>Tiêu đề lớn</label>
              <input
                className="form-control"
                value={formData.hero.title}
                onChange={(e) => handleHeroChange("title", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Mô tả ngắn</label>
              <textarea
                className="form-control"
                value={formData.hero.subtitle}
                onChange={(e) => handleHeroChange("subtitle", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Link ảnh nền (Background URL)</label>
              <input
                className="form-control"
                value={formData.hero.image}
                onChange={(e) => handleHeroChange("image", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          {/* CARD 2: PAIN POINTS & ADVANTAGES */}
          <div className="editor-card">
            <h3 className="card-title">So sánh (Điểm yếu & Điểm mạnh)</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: 10,
                    fontWeight: "bold",
                    color: "#ff4d4f",
                  }}
                >
                  Điểm Yếu (Pain Points)
                </label>
                {formData.painpoints.map((item, i) => (
                  <div key={i} className="dynamic-list-item">
                    <textarea
                      className="form-control"
                      rows={2}
                      value={item}
                      onChange={(e) =>
                        handleArrayChange("painpoints", i, e.target.value)
                      }
                    />
                    <button
                      className="btn-icon"
                      onClick={() => removeArrayItem("painpoints", i)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
                <button
                  className="btn-add-mini"
                  onClick={() => addArrayItem("painpoints")}
                >
                  + Thêm dòng
                </button>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: 10,
                    fontWeight: "bold",
                    color: "#52c41a",
                  }}
                >
                  Điểm Mạnh (Advantages)
                </label>
                {formData.advantages.map((item, i) => (
                  <div key={i} className="dynamic-list-item">
                    <textarea
                      className="form-control"
                      rows={2}
                      value={item}
                      onChange={(e) =>
                        handleArrayChange("advantages", i, e.target.value)
                      }
                    />
                    <button
                      className="btn-icon"
                      onClick={() => removeArrayItem("advantages", i)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
                <button
                  className="btn-add-mini"
                  onClick={() => addArrayItem("advantages")}
                >
                  + Thêm dòng
                </button>
              </div>
            </div>
          </div>

          {/* CARD 3: SOLUTIONS (TAB QUẢN LÝ) */}
          <div className="editor-card">
            <div className="card-title">
              <span>Chi tiết Giải Pháp</span>
              <button
                className="btn-add-mini"
                style={{ width: "auto" }}
                onClick={addSol}
              >
                + Thêm Giải Pháp Mới
              </button>
            </div>

            {/* Tab Selector */}
            <div className="solutions-tabs">
              {formData.solutions.map((sol) => (
                <button
                  key={sol.id}
                  className={`sol-tab-btn ${activeTab === sol.id ? "active" : ""}`}
                  onClick={() => setActiveTab(sol.id)}
                >
                  {sol.tabLabel || "Chưa đặt tên"}
                </button>
              ))}
            </div>

            {/* Form chi tiết cho giải pháp đang chọn */}
            {currentSol ? (
              <div className="current-sol-form animate-fade-in">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginBottom: 10,
                  }}
                >
                  <button
                    onClick={() => removeSol(currentSol.id)}
                    style={{
                      color: "red",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    Xóa giải pháp này
                  </button>
                </div>

                <div className="form-group">
                  <label>Tên Tab (Hiển thị trên thanh điều hướng)</label>
                  <input
                    className="form-control"
                    value={currentSol.tabLabel}
                    onChange={(e) =>
                      handleSolChange("tabLabel", e.target.value)
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Tiêu đề giải pháp</label>
                  <input
                    className="form-control"
                    value={currentSol.title}
                    onChange={(e) => handleSolChange("title", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Mô tả giải pháp</label>
                  <textarea
                    className="form-control"
                    value={currentSol.desc}
                    onChange={(e) => handleSolChange("desc", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Ảnh minh họa giải pháp</label>
                  <input
                    className="form-control"
                    value={currentSol.bgImage}
                    onChange={(e) => handleSolChange("bgImage", e.target.value)}
                  />
                </div>

                {/* List Features */}
                <div className="form-group">
                  <label>Danh sách tính năng nổi bật</label>
                  {currentSol.features?.map((f, i) => (
                    <div key={i} className="dynamic-list-item">
                      <input
                        className="form-control"
                        value={f}
                        onChange={(e) => {
                          const newFeatures = [...currentSol.features];
                          newFeatures[i] = e.target.value;
                          handleSolChange("features", newFeatures);
                        }}
                      />
                      <button
                        className="btn-icon"
                        onClick={() => {
                          const newFeatures = currentSol.features.filter(
                            (_, idx) => idx !== i,
                          );
                          handleSolChange("features", newFeatures);
                        }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                  <button
                    className="btn-add-mini"
                    onClick={() =>
                      handleSolChange("features", [
                        ...(currentSol.features || []),
                        "Tính năng mới",
                      ])
                    }
                  >
                    + Thêm tính năng
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", color: "#999", padding: 20 }}>
                Chưa có giải pháp nào
              </div>
            )}
          </div>
        </div>

        {/* === CỘT PHẢI: LIVE PREVIEW === */}
        <div className="editor-right-column">
          <div className="preview-sticky">
            <div className="preview-header">
              <span>LIVE PREVIEW</span>
              <FaDesktop />
            </div>

            {/* 1. Preview Hero */}
            <div
              className="prev-hero"
              style={{ backgroundImage: `url(${formData.hero.image})` }}
            >
              <div className="prev-hero-overlay"></div>
              <div className="prev-hero-content">
                <h1>{formData.hero.title || "Tiêu đề Hero"}</h1>
                <p>{formData.hero.subtitle || "Mô tả ngắn..."}</p>
              </div>
            </div>

            {/* 2. Preview Lists */}
            <div className="prev-lists">
              <div className="prev-col pain">
                <h4>Thách thức</h4>
                <ul>
                  {formData.painpoints.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="prev-col adv">
                <h4>Lợi ích</h4>
                <ul>
                  {formData.advantages.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 3. Preview Solution */}
            {currentSol && (
              <div className="prev-sol">
                <div className="prev-sol-label">{currentSol.tabLabel}</div>

                <div
                  className="prev-sol-card"
                  style={{ backgroundImage: `url(${currentSol.bgImage})` }}
                >
                  <div className="prev-sol-gradient">
                    <div className="prev-sol-content">
                      <h3>{currentSol.title || "Tiêu đề giải pháp"}</h3>
                      <p>{currentSol.desc || "Mô tả giải pháp..."}</p>
                      <ul className="prev-features">
                        {currentSol.features?.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                padding: 15,
                textAlign: "center",
                color: "#ccc",
                fontSize: 10,
                fontStyle: "italic",
                borderTop: "1px solid #eee",
              }}
            >
              Mô phỏng giao diện người dùng cuối
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminApplicationDetail;
