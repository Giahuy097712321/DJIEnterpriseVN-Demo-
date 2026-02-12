import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./editEcosystem.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function EditEcosystemModal({ open, card, onClose, onUpdated }) {
  const emptyForm = {
    id: null,
    image_url: "",
    external_link: "",
    sort_order: 0,
    is_active: true,

    group_vi: "",
    group_en: "",

    title_vi: "",
    desc_vi: "",
    title_en: "",
    desc_en: "",
  };

  const [form, setForm] = useState(emptyForm);

  /* ================= LOAD ================= */
  useEffect(() => {
    if (!card) return;
    setForm(card);
  }, [card]);

  if (!open) return null;

  /* ================= CHANGE ================= */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    try {
      const payload = {
        image_url: form.image_url,
        external_link: form.external_link,
        sort_order: Number(form.sort_order),
        is_active: form.is_active,

        translations: {
          vi: {
            group_name: form.group_vi,
            title: form.title_vi,
            description: form.desc_vi,
          },
          en: {
            group_name: form.group_en,
            title: form.title_en,
            description: form.desc_en,
          },
        },
      };

      const res = await fetch(`${API_URL}/api/ecosystem/${form.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      toast.success("Cập nhật thành công");

      onUpdated({ ...form });
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="eco-modal-overlay">
      <div className="eco-modal eco-modal-large">
        <h3>Chỉnh sửa Ecosystem Card</h3>

        <div className="eco-form-grid">
          <input name="image_url" value={form.image_url} onChange={handleChange} />
          <input name="external_link" value={form.external_link} onChange={handleChange} />
          <input type="number" name="sort_order" value={form.sort_order} onChange={handleChange} />

          <label>
            <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} />
            Hiển thị
          </label>
        </div>

        <div className="eco-translate-grid">
          <div>
            <h4>🇻🇳 Tiếng Việt</h4>
            <input name="group_vi" value={form.group_vi} onChange={handleChange} placeholder="Nhóm" />
            <input name="title_vi" value={form.title_vi} onChange={handleChange} placeholder="Tiêu đề" />
            <textarea name="desc_vi" value={form.desc_vi} onChange={handleChange} />
          </div>

          <div>
            <h4>🇺🇸 English</h4>

            <input
              name="group_en"
              value={form.group_en}
              onChange={handleChange}
              placeholder="Group"
            />

            <input
              name="title_en"
              value={form.title_en}
              onChange={handleChange}
              placeholder="Title"
            />

            <textarea
              name="desc_en"
              value={form.desc_en}
              onChange={handleChange}
              placeholder="Description"
            />
          </div>

        </div>

        <div className="eco-modal-actions">
          <button className="eco-cancel" onClick={onClose}>
            Hủy
          </button>

          <button className="eco-save" onClick={handleSave}>
            Lưu
          </button>

        </div>
      </div>
    </div>
  );
}
