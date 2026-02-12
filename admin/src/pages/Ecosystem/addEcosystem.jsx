import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./addEcosystem.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function AddEcosystem() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  /* ================= STATE ================= */
  const [form, setForm] = useState({
    image_url: "",
    external_link: "",
    sort_order: 0,
    is_active: true,

    translations: {
      vi: {
        group_name: "",
        title: "",
        description: "",
      },
      en: {
        group_name: "",
        title: "",
        description: "",
      },
    },
  });

  /* ================= COMMON CHANGE ================= */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* ================= TRANSLATION CHANGE ================= */
  const handleLangChange = (lang, field, value) => {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lang]: {
          ...prev.translations[lang],
          [field]: value,
        },
      },
    }));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/api/ecosystem/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      toast.success("Thêm thành công 🎉");

      setTimeout(() => navigate("/ecosystem"), 600);
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="eco-add-page">
      <div className="eco-add-container">
        <h2 className="eco-add-title">Thêm Hệ Sinh Thái</h2>

        <form className="eco-form" onSubmit={handleSubmit}>

          {/* ===== COMMON INFO ===== */}
          <div className="eco-form-grid">
            <input
              name="image_url"
              placeholder="Image URL"
              value={form.image_url}
              onChange={handleChange}
            />

            <input
              name="external_link"
              placeholder="External link"
              value={form.external_link}
              onChange={handleChange}
            />

            <input
              name="sort_order"
              type="number"
              value={form.sort_order}
              onChange={handleChange}
            />

            <label className="eco-checkbox">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
              />
              Hiển thị
            </label>
          </div>

          {/* ================= GRID 2 NGÔN NGỮ ================= */}
          <div className="eco-translate-grid">

            {/* 🇻🇳 VI */}
            <div>
              <h4>🇻🇳 Tiếng Việt</h4>

              <input
                placeholder="Nhóm (VI)"
                value={form.translations.vi.group_name}
                onChange={(e) =>
                  handleLangChange("vi", "group_name", e.target.value)
                }
                required
              />

              <input
                placeholder="Tên (VI)"
                value={form.translations.vi.title}
                onChange={(e) =>
                  handleLangChange("vi", "title", e.target.value)
                }
                required
              />

              <textarea
                placeholder="Mô tả (VI)"
                value={form.translations.vi.description}
                onChange={(e) =>
                  handleLangChange("vi", "description", e.target.value)
                }
              />
            </div>

            {/* 🇺🇸 EN */}
            <div>
              <h4>🇺🇸 English</h4>

              <input
                placeholder="Group (EN)"
                value={form.translations.en.group_name}
                onChange={(e) =>
                  handleLangChange("en", "group_name", e.target.value)
                }
              />

              <input
                placeholder="Title (EN)"
                value={form.translations.en.title}
                onChange={(e) =>
                  handleLangChange("en", "title", e.target.value)
                }
              />

              <textarea
                placeholder="Description (EN)"
                value={form.translations.en.description}
                onChange={(e) =>
                  handleLangChange("en", "description", e.target.value)
                }
              />
            </div>
          </div>

          <button className="eco-submit-btn" disabled={loading}>
            {loading ? "Đang lưu..." : "Lưu card"}
          </button>
        </form>
      </div>
    </div>
  );
}
