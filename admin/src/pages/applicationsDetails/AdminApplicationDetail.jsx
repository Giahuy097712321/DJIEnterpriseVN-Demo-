import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaTrash,
  FaDesktop,
  FaLock,
  FaExclamationTriangle,
  FaFlag,
  FaGlobe,
  FaPlus,
} from "react-icons/fa";
import "./applicationEditor.css";

const API_URL = import.meta.env.VITE_API_URL;

// Component chọn sản phẩm có hình ảnh
const ProductSelector = ({ options, onSelect, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = options.filter((opt) =>
    opt.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ position: "relative", marginBottom: 10 }}>
      <div
        className="form-control"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ color: "#555" }}>{placeholder}</span>
        <FaPlus style={{ fontSize: 12 }} />
      </div>

      {isOpen && (
        <>
          <div
            style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: 998 }}
            onClick={() => setIsOpen(false)}
          />
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              width: "100%",
              maxHeight: "300px",
              overflowY: "auto",
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: "4px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              zIndex: 999,
              marginTop: "4px",
            }}
          >
            <div style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
              <input
                type="text"
                placeholder="Tìm kiếm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "100%", padding: "6px 10px", border: "1px solid #eee", borderRadius: "4px", outline: "none" }}
                autoFocus
              />
            </div>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((p) => (
                <div
                  key={p.id}
                  onClick={() => { onSelect(p.id); setIsOpen(false); setSearchTerm(""); }}
                  style={{ padding: "8px 12px", display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", borderBottom: "1px solid #f9f9f9" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f0f5ff")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <img
                    src={p.image ? p.image.replace("dji-official-aps.djicdn.com", "dji-official-fe.djicdn.com") : "https://via.placeholder.com/40"}
                    alt={p.name}
                    style={{ width: "40px", height: "40px", objectFit: "contain", borderRadius: "4px", border: "1px solid #eee", backgroundColor: "#fff" }}
                    onError={(e) => (e.target.style.display = "none")}
                  />
                  <span style={{ fontSize: "13px", fontWeight: "500" }}>{p.name}</span>
                </div>
              ))
            ) : (
              <div style={{ padding: "15px", textAlign: "center", color: "#999", fontSize: "13px" }}>Không tìm thấy sản phẩm</div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const AdminApplicationDetail = () => {
  const { subSlug } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("");

  // Danh sách toàn bộ sản phẩm lấy từ DB
  const [availableProducts, setAvailableProducts] = useState([]);

  // LẤY DỮ LIỆU NGÀNH
  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      try {
        // 1. Fetch products first, as they are needed for migration
        const productsRes = await fetch(
          `${API_URL}/api/product-manager?includeComparisonOnly=true`,
        );
        const productsResult = await productsRes.json();
        let allProducts = [];
        if (productsResult.success && Array.isArray(productsResult.data)) {
          allProducts = productsResult.data.flatMap((cat) => cat.items || []);
          setAvailableProducts(allProducts);
        }

        // 2. Fetch industry data
        const industryRes = await fetch(
          `${API_URL}/api/industries/details/${subSlug}`,
        );
        const industryResult = await industryRes.json();

        if (industryResult.success) {
          const data = industryResult.data;

          // Find ID fallback
          if (!data.id && data._id) data.id = data._id;
          if (data.id === undefined || data.id === null) {
            try {
              const listRes = await fetch(`${API_URL}/api/industries`);
              const listResult = await listRes.json();
              if (listResult.success && Array.isArray(listResult.data)) {
                const findIdBySlug = (items, targetSlug) => {
                  for (const item of items) {
                    if (item.slug === targetSlug) return item.id;
                    const children =
                      item.children || item.items || item.content || [];
                    if (children.length > 0) {
                      const found = findIdBySlug(children, targetSlug);
                      if (found) return found;
                    }
                  }
                  return null;
                };
                const foundId = findIdBySlug(listResult.data, subSlug);
                if (foundId) data.id = foundId;
              }
            } catch (e) {
              console.error("Lỗi tìm ID dự phòng:", e);
            }
          }

          // Data normalization and migration
          if (!data.painpoints) data.painpoints = [];
          if (!data.painpoints_en) data.painpoints_en = [];
          if (!data.advantages) data.advantages = [];
          if (!data.advantages_en) data.advantages_en = [];
          if (!data.solutions) data.solutions = [];

          const droneRegex = /(matrice|mavic|phantom|inspire|drone|flycam)/i;

          data.solutions = data.solutions.map((sol) => {
            const newSol = {
              ...sol,
              details: {
                ...sol.details,
                workflow: sol.details?.workflow || [],
              },
            };

            // MIGRATION LOGIC from relatedProducts to drones/payloads
            if (sol.relatedProducts?.length > 0 && !sol.drones && !sol.payloads) {
              newSol.drones = [];
              newSol.payloads = [];
              sol.relatedProducts.forEach((prodId) => {
                const product = allProducts.find((p) => p.id === prodId);
                if (product) {
                  const item = { productId: prodId, description: "", description_en: "" };
                  if (droneRegex.test(product.name)) {
                    newSol.drones.push(item);
                  } else {
                    newSol.payloads.push(item);
                  }
                }
              });
              delete newSol.relatedProducts;
            }

            // Ensure arrays exist for new solutions
            if (!newSol.drones) newSol.drones = [];
            if (!newSol.payloads) newSol.payloads = [];

            return newSol;
          });

          setFormData(data);
          if (data.solutions.length > 0) setActiveTab(data.solutions[0].id);
        } else {
          toast.error("Không tải được dữ liệu");
        }
      } catch (err) {
        toast.error("Lỗi kết nối hoặc xử lý dữ liệu");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (subSlug) loadAllData();
  }, [subSlug]);

  const isLocked = formData
    ? formData.level === 0 || formData.level === 1
    : false;

  // CÁC HÀM XỬ LÝ TEXT CHUNG
  const handleHeroChange = (field, value) => {
    if (isLocked) return;
    setFormData((prev) => ({
      ...prev,
      hero: { ...prev.hero, [field]: value },
    }));
  };

  const handleArrayChange = (type, index, value) => {
    if (isLocked) return;
    const newList = [...formData[type]];
    newList[index] = value;
    setFormData((prev) => ({ ...prev, [type]: newList }));
  };

  const addArrayItem = (type) => {
    if (isLocked) return;
    setFormData((prev) => {
      const newState = { ...prev };
      newState[type] = [...prev[type], ""];
      const enType = `${type}_en`;
      newState[enType] = [...(prev[enType] || []), ""];
      return newState;
    });
  };

  const removeArrayItem = (type, index) => {
    if (isLocked) return;
    setFormData((prev) => {
      const newState = { ...prev };
      newState[type] = prev[type].filter((_, i) => i !== index);
      const enType = `${type}_en`;
      if (prev[enType])
        newState[enType] = prev[enType].filter((_, i) => i !== index);
      return newState;
    });
  };

  // CÁC HÀM XỬ LÝ SOLUTIONS (GIẢI PHÁP)
  const currentSolIndex = formData?.solutions?.findIndex(
    (s) => s.id === activeTab,
  );
  const currentSol =
    currentSolIndex !== -1 ? formData?.solutions[currentSolIndex] : null;

  const handleSolChange = (field, value) => {
    if (isLocked || !currentSol) return;
    const newSols = [...formData.solutions];
    newSols[currentSolIndex] = { ...newSols[currentSolIndex], [field]: value };
    setFormData((prev) => ({ ...prev, solutions: newSols }));
  };

  // --- [MỚI] QUẢN LÝ DRONE & PAYLOAD ---
  const handleDeviceChange = (type, index, field, value) => {
    if (isLocked || !currentSol) return;
    
    setFormData((prev) => {
      const newSols = [...prev.solutions];
      const solIndex = newSols.findIndex(s => s.id === activeTab);
      if (solIndex === -1) return prev;

      const newSol = { ...newSols[solIndex] };
      const newDevices = [...(newSol[type] || [])];
      newDevices[index] = { ...newDevices[index], [field]: value };
      newSol[type] = newDevices;
      
      newSols[solIndex] = newSol;
      return { ...prev, solutions: newSols };
    });
  };

  const addDevice = (type, productId) => {
    if (isLocked || !currentSol || !productId) return;

    setFormData((prev) => {
      const newSols = [...prev.solutions];
      const solIndex = newSols.findIndex(s => s.id === activeTab);
      if (solIndex === -1) return prev;

      const newSol = { ...newSols[solIndex] };
      const currentDevices = newSol[type] || [];

      if (currentDevices.some((d) => String(d.productId) === String(productId))) {
        toast.warn("Sản phẩm này đã được thêm.");
        return prev;
      }

      newSol[type] = [...currentDevices, { productId, description: "", description_en: "" }];
      newSols[solIndex] = newSol;
      return { ...prev, solutions: newSols };
    });
  };

  const removeDevice = (type, index) => {
    if (isLocked || !currentSol) return;

    setFormData((prev) => {
      const newSols = [...prev.solutions];
      const solIndex = newSols.findIndex(s => s.id === activeTab);
      if (solIndex === -1) return prev;

      const newSol = { ...newSols[solIndex] };
      newSol[type] = (newSol[type] || []).filter((_, i) => i !== index);
      
      newSols[solIndex] = newSol;
      return { ...prev, solutions: newSols };
    });
  };
  // --- [MỚI] QUẢN LÝ QUY TRÌNH (WORKFLOW) ---
  const handleWorkflowChange = (index, field, value) => {
    if (isLocked || !currentSol) return;
    const newSols = [...formData.solutions];
    const sol = newSols[currentSolIndex];

    if (!sol.details) sol.details = {};
    if (!sol.details.workflow) sol.details.workflow = [];

    sol.details.workflow[index] = {
      ...sol.details.workflow[index],
      [field]: value,
    };
    setFormData((prev) => ({ ...prev, solutions: newSols }));
  };

  const addWorkflow = () => {
    if (isLocked || !currentSol) return;
    const newSols = [...formData.solutions];
    const sol = newSols[currentSolIndex];
    if (!sol.details) sol.details = {};
    if (!sol.details.workflow) sol.details.workflow = [];

    sol.details.workflow.push({
      title: "",
      desc: "",
      title_en: "",
      desc_en: "",
    });
    setFormData((prev) => ({ ...prev, solutions: newSols }));
  };

  const removeWorkflow = (index) => {
    if (isLocked || !currentSol) return;
    const newSols = [...formData.solutions];
    newSols[currentSolIndex].details.workflow = newSols[
      currentSolIndex
    ].details.workflow.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, solutions: newSols }));
  };

  // THÊM XÓA SOLUTION
  const addSol = () => {
    if (isLocked) return;
    const newId = `new-${Date.now()}`;
    const newSol = {
      id: newId,
      tabLabel: "Giải pháp Mới",
      tabLabel_en: "New Solution",
      title: "",
      title_en: "",
      desc: "",
      desc_en: "",
      bgImage: "",
      features: [],
      features_en: [],
      drones: [],
      payloads: [],
      details: { workflow: [] },
    };
    setFormData((prev) => ({
      ...prev,
      solutions: [...prev.solutions, newSol],
    }));
    setActiveTab(newId);
  };

  const removeSol = (id) => {
    if (isLocked) return;
    if (!window.confirm("Xóa giải pháp này?")) return;
    const newSols = formData.solutions.filter((s) => s.id !== id);
    setFormData((prev) => ({ ...prev, solutions: newSols }));
    if (newSols.length > 0) setActiveTab(newSols[0].id);
    else setActiveTab("");
  };

  // LƯU DỮ LIỆU
  const handleSave = async () => {
    if (isLocked) return;
    const idToUpdate =
      formData.id !== undefined && formData.id !== null
        ? formData.id
        : formData._id;
    if (idToUpdate === undefined || idToUpdate === null) {
      toast.error("Lỗi: Không tìm thấy ID của bản ghi này.");
      return;
    }
    setSaving(true);
    try {
      const sanitizedSolutions = formData.solutions.map((sol) => {
        const { relatedProducts, ...rest } = sol; // Remove old field if it exists
        return {
          ...rest,
          drones: sol.drones || [],
          payloads: sol.payloads || [],
        };
      });

      const payload = {
        ...formData,
        name: formData.hero?.title || formData.name,
        name_en: formData.hero?.title_en || formData.name_en,
        description: formData.hero?.subtitle || formData.description,
        description_en: formData.hero?.subtitle_en || formData.description_en,
        heroImage: formData.hero?.image || formData.heroImage,
        painpoints: formData.painpoints || [],
        advantages: formData.advantages || [],
        solutions: sanitizedSolutions,
      };
      delete payload.drones;
      delete payload.payloads;

      const res = await fetch(
        `${API_URL}/api/industries/update/${idToUpdate}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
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

  const droneRegex = /(matrice|mavic|phantom|inspire|drone|flycam)/i;
  const availableDrones = availableProducts.filter((p) => droneRegex.test(p.name));
  const availablePayloads = availableProducts.filter((p) => !droneRegex.test(p.name));
  const getProductInfo = (id) => availableProducts.find((p) => String(p.id) === String(id)) || null;

  return (
    <div className="app-editor-wrapper">
      <div className="editor-header">
        <div>
          <button
            className="btn-back"
            onClick={() => navigate(-1)}
            style={{ marginBottom: 10 }}
          >
            <FaArrowLeft /> Quay lại
          </button>
          <h2>
            Biên tập: {formData.hero.title}{" "}
            {isLocked && (
              <span style={{ fontSize: 14, color: "#ff4d4f", marginLeft: 10 }}>
                (Chế độ xem)
              </span>
            )}
          </h2>
        </div>
        {!isLocked ? (
          <button className="btn-save" onClick={handleSave} disabled={saving}>
            <FaSave /> {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
          </button>
        ) : (
          <button
            className="btn-save"
            disabled
            style={{ backgroundColor: "#ccc", cursor: "not-allowed" }}
          >
            <FaLock /> Bị khóa
          </button>
        )}
      </div>

      {isLocked && (
        <div
          style={{
            background: "#fff2f0",
            border: "1px solid #ffccc7",
            padding: "10px 15px",
            borderRadius: 8,
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "#cf1322",
          }}
        >
          <FaExclamationTriangle />
          <span>
            <strong>Lưu ý:</strong> Bạn đang xem danh mục cấp cao. Chỉ sửa được
            ở mức Ứng dụng cụ thể (Level 2 trở lên).
          </span>
        </div>
      )}

      <div className="editor-layout">
        <div className="editor-left-column">
          {/* CARD 1: HERO */}
          <div className="editor-card">
            <h3 className="card-title">Phần mở đầu (Hero Section)</h3>
            <div className="form-group">
              <label>
                <FaFlag color="#d93025" /> Tiêu đề lớn (VI)
              </label>
              <input
                className="form-control"
                value={formData.hero.title}
                onChange={(e) => handleHeroChange("title", e.target.value)}
                disabled={isLocked}
              />
            </div>
            <div className="form-group">
              <label>
                <FaGlobe color="#1890ff" /> Tiêu đề lớn (EN)
              </label>
              <input
                className="form-control"
                value={formData.hero.title_en || ""}
                onChange={(e) => handleHeroChange("title_en", e.target.value)}
                disabled={isLocked}
              />
            </div>
            <div className="form-group">
              <label>
                <FaFlag color="#d93025" /> Mô tả ngắn (VI)
              </label>
              <textarea
                className="form-control"
                value={formData.hero.subtitle}
                onChange={(e) => handleHeroChange("subtitle", e.target.value)}
                disabled={isLocked}
              />
            </div>
            <div className="form-group">
              <label>
                <FaGlobe color="#1890ff" /> Mô tả ngắn (EN)
              </label>
              <textarea
                className="form-control"
                value={formData.hero.subtitle_en || ""}
                onChange={(e) =>
                  handleHeroChange("subtitle_en", e.target.value)
                }
                disabled={isLocked}
              />
            </div>
            <div className="form-group">
              <label>Link ảnh nền (Background URL)</label>
              <input
                className="form-control"
                value={formData.hero.image}
                onChange={(e) => handleHeroChange("image", e.target.value)}
                disabled={isLocked}
              />
            </div>
          </div>

          {/* CARD 2: SO SÁNH */}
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
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                      }}
                    >
                      <textarea
                        className="form-control"
                        rows={2}
                        value={item}
                        onChange={(e) =>
                          handleArrayChange("painpoints", i, e.target.value)
                        }
                        disabled={isLocked}
                      />
                      <textarea
                        className="form-control"
                        rows={2}
                        value={formData.painpoints_en?.[i] || ""}
                        onChange={(e) =>
                          handleArrayChange("painpoints_en", i, e.target.value)
                        }
                        disabled={isLocked}
                        style={{ background: "#f0f5ff" }}
                      />
                    </div>
                    {!isLocked && (
                      <button
                        className="btn-icon"
                        onClick={() => removeArrayItem("painpoints", i)}
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
                {!isLocked && (
                  <button
                    className="btn-add-mini"
                    onClick={() => addArrayItem("painpoints")}
                  >
                    + Thêm dòng
                  </button>
                )}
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
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                      }}
                    >
                      <textarea
                        className="form-control"
                        rows={2}
                        value={item}
                        onChange={(e) =>
                          handleArrayChange("advantages", i, e.target.value)
                        }
                        disabled={isLocked}
                      />
                      <textarea
                        className="form-control"
                        rows={2}
                        value={formData.advantages_en?.[i] || ""}
                        onChange={(e) =>
                          handleArrayChange("advantages_en", i, e.target.value)
                        }
                        disabled={isLocked}
                        style={{ background: "#f0f5ff" }}
                      />
                    </div>
                    {!isLocked && (
                      <button
                        className="btn-icon"
                        onClick={() => removeArrayItem("advantages", i)}
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
                {!isLocked && (
                  <button
                    className="btn-add-mini"
                    onClick={() => addArrayItem("advantages")}
                  >
                    + Thêm dòng
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CARD 3: SOLUTIONS */}
          <div className="editor-card">
            <div className="card-title">
              <span>Chi tiết Giải Pháp</span>
              {!isLocked && (
                <button
                  className="btn-add-mini"
                  style={{ width: "auto" }}
                  onClick={addSol}
                >
                  + Thêm Giải Pháp Mới
                </button>
              )}
            </div>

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

            {currentSol ? (
              <div className="current-sol-form animate-fade-in">
                {!isLocked && (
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
                )}

                <div className="form-group">
                  <label>Tên Tab (VI / EN)</label>
                  <div style={{ display: "flex", gap: 10 }}>
                    <input
                      className="form-control"
                      value={currentSol.tabLabel}
                      onChange={(e) =>
                        handleSolChange("tabLabel", e.target.value)
                      }
                      disabled={isLocked}
                    />
                    <input
                      className="form-control"
                      value={currentSol.tabLabel_en || ""}
                      onChange={(e) =>
                        handleSolChange("tabLabel_en", e.target.value)
                      }
                      disabled={isLocked}
                      style={{ background: "#f0f5ff" }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Tiêu đề & Mô tả (VI / EN)</label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                    }}
                  >
                    <div>
                      <input
                        className="form-control"
                        value={currentSol.title}
                        onChange={(e) =>
                          handleSolChange("title", e.target.value)
                        }
                        disabled={isLocked}
                        style={{ marginBottom: 5 }}
                      />
                      <textarea
                        className="form-control"
                        value={currentSol.desc}
                        onChange={(e) =>
                          handleSolChange("desc", e.target.value)
                        }
                        disabled={isLocked}
                        rows={3}
                      />
                    </div>
                    <div>
                      <input
                        className="form-control"
                        value={currentSol.title_en || ""}
                        onChange={(e) =>
                          handleSolChange("title_en", e.target.value)
                        }
                        disabled={isLocked}
                        style={{ marginBottom: 5, background: "#f0f5ff" }}
                      />
                      <textarea
                        className="form-control"
                        value={currentSol.desc_en || ""}
                        onChange={(e) =>
                          handleSolChange("desc_en", e.target.value)
                        }
                        disabled={isLocked}
                        rows={3}
                        style={{ background: "#f0f5ff" }}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Ảnh minh họa Banner</label>
                  <input
                    className="form-control"
                    value={currentSol.bgImage}
                    onChange={(e) => handleSolChange("bgImage", e.target.value)}
                    disabled={isLocked}
                  />
                </div>

                <hr style={{ margin: "20px 0", borderColor: "#eee" }} />

                {/* GIAO DIỆN CHỌN SẢN PHẨM & QUY TRÌNH (3 CỘT) */}
                <h4 style={{ marginBottom: 15, color: "#1890ff" }}>
                  Thông tin chi tiết (Drone / Payload / Workflow)
                </h4>

                <div className="solution-details-grid">
                  {/* CỘT 1: DRONES */}
                  <div className="solution-grid-col">
                    <label className="col-title">1. Drone Platforms</label>
                    {!isLocked && (
                      <ProductSelector
                        options={availableDrones}
                        onSelect={(val) => addDevice("drones", val)}
                        placeholder="-- Thêm Drone (Chọn để thêm) --"
                      />
                    )}
                    <div className="device-list">
                      {(currentSol.drones || []).map((d, idx) => {
                        const product = availableProducts.find((p) => String(p.id) === String(d.productId));
                        return (
                          <div key={idx} className="device-item">
                            {!isLocked && (<button className="btn-remove-device" onClick={() => removeDevice("drones", idx)}>×</button>)}
                            <strong>{product?.name || "Không rõ"}</strong>
                            <textarea className="form-control" rows={5} value={d.description} onChange={(e) => handleDeviceChange("drones", idx, "description", e.target.value)} disabled={isLocked} />
                            <textarea className="form-control" rows={5} value={d.description_en} onChange={(e) => handleDeviceChange("drones", idx, "description_en", e.target.value)} disabled={isLocked} style={{ background: "#f0f5ff" }} />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CỘT 2: PAYLOADS */}
                  <div className="solution-grid-col">
                    <label className="col-title">2. Payloads & Software</label>
                    {!isLocked && (
                      <ProductSelector
                        options={availablePayloads}
                        onSelect={(val) => addDevice("payloads", val)}
                        placeholder="-- Thêm Payload (Chọn để thêm) --"
                      />
                    )}
                    <div className="device-list">
                      {(currentSol.payloads || []).map((d, idx) => {
                        const product = availableProducts.find((p) => String(p.id) === String(d.productId));
                        return (
                          <div key={idx} className="device-item">
                            {!isLocked && (<button className="btn-remove-device" onClick={() => removeDevice("payloads", idx)}>×</button>)}
                            <strong>{product?.name || "Không rõ"}</strong>
                            <textarea className="form-control" rows={5} value={d.description} onChange={(e) => handleDeviceChange("payloads", idx, "description", e.target.value)} disabled={isLocked} />
                            <textarea className="form-control" rows={5} value={d.description_en} onChange={(e) => handleDeviceChange("payloads", idx, "description_en", e.target.value)} disabled={isLocked} style={{ background: "#f0f5ff" }} />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CỘT 3: WORKFLOW */}
                  <div className="solution-grid-col">
                    <label className="col-title">3. Workflow</label>
                    {(currentSol.details?.workflow || []).map((w, idx) => (
                      <div key={idx} className="device-item">
                        {!isLocked && (<button className="btn-remove-device" onClick={() => removeWorkflow(idx)}>×</button>)}
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          <input className="form-control" value={w.title} onChange={(e) => handleWorkflowChange(idx, "title", e.target.value)} disabled={isLocked} />
                          <input className="form-control" value={w.title_en || ""} onChange={(e) => handleWorkflowChange(idx, "title_en", e.target.value)} disabled={isLocked} style={{ background: "#f0f5ff" }} />
                          <textarea className="form-control" rows={2} value={w.desc} onChange={(e) => handleWorkflowChange(idx, "desc", e.target.value)} disabled={isLocked} />
                          <textarea className="form-control" rows={2} value={w.desc_en || ""} onChange={(e) => handleWorkflowChange(idx, "desc_en", e.target.value)} disabled={isLocked} style={{ background: "#f0f5ff" }} />
                        </div>
                      </div>
                    ))}
                    {!isLocked && (
                      <button className="btn-add-mini" onClick={addWorkflow} style={{ marginTop: "auto" }}>
                        + Thêm Bước
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", color: "#999", padding: 20 }}>
                Chưa có giải pháp nào
              </div>
            )}
          </div>
        </div>

        {/* CỘT PHẢI: LIVE PREVIEW (MINI VERSION) */}
        <div className="editor-right-column">
          <div
            className="preview-sticky"
          >
            <h4 style={{ marginBottom: 15, borderBottom: "1px solid #eee", paddingBottom: 10 }}>
              Xem trước (Mini Preview)
            </h4>

            {/* HERO PREVIEW */}
            <div className="app-hero" style={{ height: 180, marginBottom: 20, position: "relative", overflow: "hidden", borderRadius: 4 }}>
              <div className="hero-bg-wrapper" style={{ position: "absolute", inset: 0 }}>
                <img
                  src={formData.hero.image}
                  alt="Hero"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  onError={(e) => (e.target.src = "https://via.placeholder.com/400x200")}
                />
                <div className="hero-overlay" style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }}></div>
              </div>
              <div className="hero-content" style={{ position: "relative", zIndex: 2, color: "white", padding: 15, textAlign: "center", transform: "scale(0.9)" }}>
                <h3 style={{ fontSize: 18, marginBottom: 5 }}>{formData.hero.title || "Tiêu đề"}</h3>
                <p style={{ fontSize: 12, opacity: 0.9 }}>{formData.hero.subtitle || "Mô tả"}</p>
              </div>
            </div>

            {/* SOLUTION PREVIEW */}
            {currentSol ? (
              <div style={{ border: "1px solid #eee", padding: 15, borderRadius: 6, background: "#fff" }}>
                <h5 style={{ color: "#0070d5", marginBottom: 10, fontSize: 15 }}>{currentSol.title || "Tiêu đề giải pháp"}</h5>
                <p style={{ fontSize: 12, color: "#666", marginBottom: 15 }}>{currentSol.desc}</p>

                <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
                  {/* Drones */}
                  <div style={{ background: "#f9f9f9", padding: 10, borderRadius: 4 }}>
                    <strong style={{ fontSize: 12, display: "block", marginBottom: 5 }}>Drone Platforms</strong>
                    {(currentSol.drones || []).map((d, i) => {
                      const p = getProductInfo(d.productId);
                      return (
                        <div key={i} style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                          {p?.image && <img src={p.image} style={{ width: 30, height: 30, objectFit: "contain" }} />}
                          <div style={{ fontSize: 11, lineHeight: 1.2 }}>
                            <div style={{ fontWeight: 600 }}>{p?.name || "Unknown"}</div>
                            <div style={{ color: "#888", fontSize: 10 }}>{d.description?.substring(0, 30)}...</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Payloads */}
                  <div style={{ background: "#f9f9f9", padding: 10, borderRadius: 4 }}>
                    <strong style={{ fontSize: 12, display: "block", marginBottom: 5 }}>Payloads</strong>
                    {(currentSol.payloads || []).map((d, i) => {
                      const p = getProductInfo(d.productId);
                      return (
                        <div key={i} style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                          {p?.image && <img src={p.image} style={{ width: 30, height: 30, objectFit: "contain" }} />}
                          <div style={{ fontSize: 11, lineHeight: 1.2 }}>
                            <div style={{ fontWeight: 600 }}>{p?.name || "Unknown"}</div>
                            <div style={{ color: "#888", fontSize: 10 }}>{d.description?.substring(0, 30)}...</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Workflow */}
                  <div style={{ background: "#f9f9f9", padding: 10, borderRadius: 4 }}>
                    <strong style={{ fontSize: 12, display: "block", marginBottom: 5 }}>Workflow</strong>
                    {(currentSol.details?.workflow || []).map((w, i) => (
                      <div key={i} style={{ fontSize: 11, marginTop: 5, borderBottom: "1px dashed #eee", paddingBottom: 3 }}>
                        <b>{i + 1}. {w.title}</b>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", color: "#999", fontSize: 13 }}>Chưa chọn giải pháp nào</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminApplicationDetail;
